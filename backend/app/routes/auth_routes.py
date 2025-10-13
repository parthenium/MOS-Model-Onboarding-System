from flask import Blueprint, request, jsonify
from app.models import User, db

auth_bp=Blueprint('auth', __name__)

@auth_bp.route('/login',methods=['POST'])
def login():
    try:
        data=request.get_json()
        email=data.get('email')
        password= data.get('password')
        
        if not email or not password:
            return jsonify({'error':'Email and password are required'}),400
        
        #finding user by his email
        user=User.query.filter_by(email=email).first()
        
        if not user:
            return jsonify({'error':'Invalid credentials'}),401
        
        #check for inputted password being same as the  saved password
        if not user.check_password(password):
            return jsonify({'error':'Invalid credentials'}), 401
        
        
        return jsonify({
            'success':True,
            'user': user.to_dict(),
            'message': 'Login successful'
        }),200
        
    except Exception as e:
        return jsonify({'error':str(e)}), 500

@auth_bp.route('/logout',methods=['POST'])
def logout():
    try:
        return jsonify({
            'success': True,
            'message':'Logout successful'
        }),200
        
    except Exception as e:
        return jsonify({'error':str(e)}),500

@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data=request.get_json()
        email=data.get('email')
        password=data.get('password')
        role= data.get('role','Tester')
        
        #avoiding empty fields of input for id and passwrd
        if not email or not password:
            return jsonify({'error':'Email and password are required'}),400
        
        #if user trying to register already exists
        existing_user = User.query.filter_by(email=email).first()
        
        if existing_user:
            #if user has been created by admin but  hasnt set their password yet, allow them to set it
            if not existing_user.password_set:
                existing_user.set_password(password)  
                existing_user.password_set=True
                db.session.commit()
                
                return jsonify({
                    'success':True,
                    'user':existing_user.to_dict(),
                    'message':'Password set successfully! You can now login.'
                }), 200
            else:
                return jsonify({'error': 'User account already exists with a password. Please login instead.'}), 400
        
        #creating completely new user (if admin hasnt created the email account)
        new_user=User(
            email=email,
            role=role,
            password_set=True
        )
        
        
        new_user.set_password(password)
        db.session.add(new_user)
        db.session.commit()
        
        return jsonify({
            'success':True,
            'user':new_user.to_dict(),
            'message':'User created successfully'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error':str(e)}),500