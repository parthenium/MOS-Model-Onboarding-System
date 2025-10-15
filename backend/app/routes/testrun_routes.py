from flask import Blueprint, request, jsonify
from app.models import TestRun, User, OEM, Model, Device, TestSuite, db
from app.utils.google_drive_service import drive_service
import json
import os

testrun_bp=Blueprint('testruns',__name__)
@testrun_bp.route('/',methods=['GET'])
def get_all_testruns():
    try:
        testruns=TestRun.query.all()
        return jsonify([testrun.to_dict() for testrun in testruns]),200
    
    except Exception as e:
        return jsonify({'error':str(e)}), 500

@testrun_bp.route('/submitted',methods=['GET'])
def get_submitted_testruns():
    try:
        testruns=TestRun.query.filter_by(status='submitted').all()
        return jsonify([testrun.to_dict() for testrun in testruns]),200
    
    except Exception as e:
        return jsonify({'error': str(e)}),500

@testrun_bp.route('/active',methods=['GET'])
def get_active_testruns():
    try:
        testruns=TestRun.query.filter_by(keep_visible=True).all()
        return jsonify([testrun.to_dict() for testrun in testruns]),200
    except Exception as e:
        return jsonify({'error': str(e)}),500

@testrun_bp.route('/approved', methods=['GET'])
def get_approved_test_runs():
    #getting test runs with status 'approved'
    try:
        test_runs = TestRun.query.filter_by(status='approved').all()
        return jsonify([run.to_dict() for run in test_runs])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@testrun_bp.route('/', methods= ['POST'])

def create_testrun():
    try:
        data=request.get_json()

        name= data.get('name')
        device_type=data.get('deviceType')
        oem_id=data.get('oemId')
        model_id=data.get('modelId')
        device_id=data.get('deviceId')
        test_suite_id= data.get('testSuiteId')
        submitted_by=data.get('submittedBy')
        keep_visible=data.get('keepVisible', False)
        status=data.get('status', 'submitted')
        results= data.get('results', None)  
        
        if not all([name, device_type, test_suite_id, submitted_by]):
            return jsonify({'error': 'Name, device type, test suite ID, and submitted by are required'}),400
        
        #validating required foreign keys
        user=User.query.get(submitted_by)
        testsuite=TestSuite.query.get(test_suite_id)
        
        if not user:
            return jsonify({'error':'User not found'}),404
        if not testsuite:
            return jsonify({'error': 'Test suite not found'}), 404
        
        #validating optional foreign keys if provided
        if oem_id and not OEM.query.get(oem_id):
            return jsonify({'error':'OEM not found'}), 404
        if model_id and not Model.query.get(model_id):
            return jsonify({'error':'Model not found'}),404
        if device_id and not Device.query.get(device_id):
            return jsonify({'error':'Device not found'}),404
        
        #create new test run
        new_testrun = TestRun(
            name=name,
            device_type=device_type,
            oem_id=oem_id,
            model_id=model_id,
            device_id=device_id,
            test_suite_id=test_suite_id,
            submitted_by=submitted_by,
            keep_visible=keep_visible,
            status=status,
            results=results  
        )
        

        db.session.add(new_testrun)
        db.session.commit()
        
        return jsonify(new_testrun.to_dict()), 201 
       
    except Exception as e:
        db.session.rollback()
        return jsonify({'error':str(e)}), 500

@testrun_bp.route('/<int:testrun_id>',methods=['GET'])
@testrun_bp.route('/<int:testrun_id>/', methods=['GET'])
def get_testrun(testrun_id):
    try:
        testrun = TestRun.query.get_or_404(testrun_id)
        return jsonify(testrun.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@testrun_bp.route('/<int:testrun_id>', methods=['PUT'])
@testrun_bp.route('/<int:testrun_id>/', methods=['PUT'])
def update_testrun(testrun_id):
        try:
            testrun=TestRun.query.get_or_404(testrun_id)
            data=request.get_json()
            if 'name' in data:
                testrun.name=data['name']
            if 'status' in data:
                testrun.status= data['status']
            if 'keepVisible' in data:
                testrun.keep_visible=data['keepVisible']
            if 'results' in data:
                testrun.results= data['results']
            

            db.session.commit()
            return jsonify(testrun.to_dict()), 200
        except Exception as e:
            db.session.rollback()
            return jsonify({'error': str(e)}),500

@testrun_bp.route('/<int:testrun_id>',methods= ['DELETE'])
@testrun_bp.route('/<int:testrun_id>/', methods=['DELETE'])
def delete_testrun(testrun_id):
    try:
        testrun = TestRun.query.get_or_404(testrun_id)

        if testrun.status == 'draft':
            db.session.delete(testrun)
            db.session.commit()
            return jsonify({'success': True, 'message': 'Test run was deleted successfully'}), 200
        elif testrun.status in ['submitted', 'approved']:
            testrun.status = 'archived'
            db.session.commit()
            return jsonify({'success': True, 'message': 'Test run was archived (soft deleted)'}), 200
        else:
            return jsonify({'error': 'Test run cannot be deleted or archived in its current status'}), 403

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@testrun_bp.route('/upload-files',methods=['POST'])
def upload_test_files():
        try:
            #checking if google drive service is available
            if not drive_service.service:
                return jsonify({
                    'error': 'Google Drive service not configured. Please set up credentials.',
                    'fallback_message': 'Files will be processed locally for now.'
                }), 503
            
            #getting form data filled by a tester
            testrun_id=request.form.get('testrunId')
            model_name= request.form.get('modelName','UnknownModel')   
            
            if not testrun_id:
                return jsonify({'error': 'TestRun ID is required'}), 400
            
            #verifying  test run exists
            testrun=TestRun.query.get(testrun_id)
            if not testrun:
                return jsonify({'error': 'Test run not found'}), 404
            
            #getting uploaded files 
            uploaded_files=request.files.getlist('files')
            if not uploaded_files:
                return jsonify({'error': 'No files uploaded'}), 400
            
            uploaded_file_urls = []
            
            for file in uploaded_files:
                if file.filename=='':
                    continue
                try:
                    #uploading to google drive
                    file_info= drive_service.upload_file(
                        file_content=file.stream,
                        filename=file.filename,
                        model_name=model_name,
                        mime_type=file.content_type or 'application/octet-stream'
                    )
                    if file_info:
                        uploaded_file_urls.append(file_info)
                    else:
                        return jsonify({'error': f'Failed to upload {file.filename}'}), 500
                        
                except Exception as e:
                    return jsonify({'error': f'Failed to upload {file.filename}: {str(e)}'}), 500
            
            #updating test run of a saved model with result file URLs
            if uploaded_file_urls:
                existing_files =testrun.uploaded_files or []
                testrun.uploaded_files=existing_files + uploaded_file_urls

                db.session.commit()
            return jsonify({
                'success':True,
                'message':f'Successfully uploaded {len(uploaded_file_urls)} files',
                'files':uploaded_file_urls
            }),200
            
        except Exception as e:
            db.session.rollback()
            return jsonify({'error':f'Upload failed: {str(e)}'}), 500



@testrun_bp.route('/<int:testrun_id>/files',methods=['GET'])
def get_testrun_files(testrun_id):
    try:
        testrun=TestRun.query.get_or_404(testrun_id)
        files=files=testrun.uploaded_files or []
        
        return jsonify({
            'success': True,
            'files':files
        }),200
        
    except Exception as e:
        return jsonify({'error':str(e)}),500


