from flask import Blueprint,request, jsonify
from app.models import User,db

user_bp = Blueprint('users',__name__)

@user_bp.route('/',methods=['GET'])
def get_all_users():
    try:
        users=User.query.all()
        return jsonify([user.to_dict() for user in users]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/', methods=['POST'])
def create_user():
    try:
        data=request.get_json()
        email=data.get('email')
        password=data.get('password')
        role=data.get('role', 'Tester')
        password_set= data.get('passwordSet', False)
        
        if not email:
            return jsonify({'error':'Email is required'}), 400
        
        #checking if user already exists
        existing_user = User.query.filter_by(email=email).first()
        if existing_user:
            return jsonify({'error': 'User with this email already exists'}), 400
        
        new_user=User(
            email=email,
            role=role,
            password_set=password_set
        )
        
        #setting password using secure hashing 
        if password:
            new_user.set_password(password)
        else:
            new_user.set_password('temp_placeholder')  
        
        db.session.add(new_user)
        db.session.commit()
        
        return jsonify(new_user.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}),500

@user_bp.route('/<int:user_id>', methods=['GET'])
def get_user(user_id):
    try:
        user=User.query.get_or_404(user_id)
        return jsonify(user.to_dict()), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@user_bp.route('/<int:user_id>',methods=['PUT'])
def update_user(user_id):
    try:
        user=User.query.get_or_404(user_id)
        data=request.get_json()
        
        if 'email' in data:
            user.email=data['email']
        if 'password' in data:
            user.set_password(data['password'])  
        if 'role' in data:
            user.role= data['role']
        if 'passwordSet' in data:
            user.password_set =data['passwordSet']
        
        db.session.commit()
        return jsonify(user.to_dict()),200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}),500

@user_bp.route('/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    try:
        user = User.query.get_or_404(user_id)
        
        #checking if user has created any test suites, if yes then cannot be deleted
        from app.models import TestSuite, TestRun
        test_suites_count=TestSuite.query.filter_by(created_by=user_id).count()
        
        if test_suites_count > 0:
            return jsonify({
                'error': f'Cannot delete user "{user.email}" because they have created {test_suites_count} test suites in the system. Please reassign or delete the associated test suites first.'
            }), 400
        
        #checking if user has submitted any test runs, if yes cannot be deleted again because then the test run loses the created_by info
        test_runs_count=TestRun.query.filter_by(submitted_by=user_id).count()
        
        if test_runs_count > 0:
            return jsonify({
                'error': f'Cannot delete user "{user.email}" because they have submitted {test_runs_count} test runs in the system. Please reassign or delete the associated test runs first.'
            }),400
        
        db.session.delete(user)
        db.session.commit()
        
        return jsonify({'success':True,'message':'User deleted successfully'}),200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error':str(e)}),500