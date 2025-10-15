from flask import Blueprint, request, jsonify
from app.models import TestSuite, User, db

testsuite_bp=Blueprint('testsuites', __name__)

@testsuite_bp.route('/',methods=['GET'])
def get_all_testsuites():
    try:
        testsuites=TestSuite.query.all()
        return jsonify([testsuite.to_dict() for testsuite in testsuites]),200
    except Exception as e:
        return jsonify({'error': str(e)}),500

@testsuite_bp.route('/',methods=['POST'])
def create_testsuite():
    try:
        data=request.get_json()
        
        name=data.get('name')
        description=data.get('description', '')
        device_type=data.get('device_type') or data.get('deviceType')
        test_cases= data.get('test_cases') or data.get('testCases')
        created_by=data.get('created_by') or data.get('createdBy')
        
        if not name or not device_type:
            return jsonify({'error': 'Name and device type are required'}), 400
        
        #validating user exists if created_by is provided
        if created_by and not User.query.get(created_by):
            return jsonify({'error': 'User not found'}), 404
        
        #creating new test suite
        new_testsuite=TestSuite(
            name=name,
            description=description,
            device_type=device_type,
            test_cases=test_cases or [],
            created_by=created_by
        )
        
        db.session.add(new_testsuite)
        db.session.commit()
        
        return jsonify(new_testsuite.to_dict()),201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@testsuite_bp.route('/<int:testsuite_id>',methods=['GET'])
def get_testsuite(testsuite_id):
    try:
        testsuite= TestSuite.query.get_or_404(testsuite_id)
        return jsonify(testsuite.to_dict()),200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@testsuite_bp.route('/<int:testsuite_id>',methods=['PUT'])
def update_testsuite(testsuite_id):
    try:
        testsuite = TestSuite.query.get_or_404(testsuite_id)
        data = request.get_json()
        
        if 'name' in data:
            testsuite.name=data['name']
        if 'description' in data:
            testsuite.description=data['description']
        
        db.session.commit()
        return jsonify(testsuite.to_dict()),200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}),500

@testsuite_bp.route('/<int:testsuite_id>',methods=['DELETE'])
def delete_testsuite(testsuite_id):
    try:
        testsuite=TestSuite.query.get_or_404(testsuite_id)

        from app.models import TestRun
        referencing_runs = TestRun.query.filter_by(test_suite_id=testsuite_id).count()
        if referencing_runs > 0:
            return jsonify({
                'error': f'Cannot delete this test suite because it is referenced by {referencing_runs} test run(s). Please delete or reassign those test runs first.'
            }), 400

        db.session.delete(testsuite)
        db.session.commit()
        
        return jsonify({'success':True,'message': 'Test suite deleted successfully'}),200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error':str(e)}),500