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
        device_type=data.get('device_type')
        test_cases= data.get('test_cases')
        created_by=data.get('createdBy')
        
        name=data.get('name') or f"{device_type} Test Suite"
        description=data.get('description', f'Test suite template for {device_type}')
        
        if not device_type or not test_cases or not created_by:
            return jsonify({'error':'Device type, test cases, and creator ID are required'}),400
        

        user= User.query.get(created_by)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        #creating new test suite
        new_testsuite=TestSuite(
            name=name,
            description=description,
            device_type=device_type,
            test_cases=test_cases,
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
        db.session.delete(testsuite)
        db.session.commit()
        
        return jsonify({'success':True,'message': 'Test suite deleted successfully'}),200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error':str(e)}),500