from flask import Flask
from flask_cors import CORS
from flask_migrate import Migrate
import os
from dotenv import load_dotenv

#loading environment variables saved in .env
load_dotenv()

def create_app():
     app= Flask(__name__)
    
     app.config['SECRET_KEY']=os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')
     app.config['SQLALCHEMY_DATABASE_URI']=os.environ.get('DATABASE_URL', 
        'postgresql://postgres:password@localhost:5432/testlab')
     app.config['SQLALCHEMY_TRACK_MODIFICATIONS']= False
    
     #google drive config
     app.config['GOOGLE_DRIVE_CREDENTIALS_PATH']=os.environ.get(
        'GOOGLE_DRIVE_CREDENTIALS_PATH', 
        os.path.join(app.root_path, '..', 'google_drive_credentials.json')
     )
    
     #innitializeing extensions with app
     from .models import db
     db.init_app(app)
    
     migrate=Migrate(app, db)
     CORS(app, origins=["http://localhost:3000"])
    
     #importing models to ensure they are registered
     from .models import User, OEM,Device, Model, TestSuite, TestRun

     with app.app_context():
         try:
             from .utils.google_drive_service import drive_service
             if hasattr(drive_service, 'is_available') and drive_service.is_available():
                 print("Google Drive integration ready")
             elif hasattr(drive_service, 'available') and drive_service.available:
                 print("Google Drive integration ready")
             else:
                 print("Google Drive service not available")
         except ImportError:
             print("Google Drive service not found")
         except Exception as e:
             print(f"Google Drive initialization error: {e}")
    
     #registering blueprints
     from .routes.auth_routes import auth_bp
     from .routes.user_routes import user_bp
     from .routes.oem_routes import oem_bp
     from .routes.device_routes import device_bp
     from .routes.model_routes import model_bp
     from .routes.testsuite_routes import testsuite_bp
     from .routes.testrun_routes import testrun_bp
    
     app.register_blueprint(auth_bp, url_prefix='/api/auth')
     app.register_blueprint(user_bp, url_prefix='/api/users')
     app.register_blueprint(oem_bp, url_prefix='/api/oems')
     app.register_blueprint(device_bp,url_prefix='/api/devices')
     app.register_blueprint(model_bp, url_prefix='/api/models')
     app.register_blueprint(testsuite_bp, url_prefix='/api/testsuites')
     app.register_blueprint(testrun_bp, url_prefix= '/api/testruns')
    
     @app.route('/')
     def health_check():
        return {'status': 'Backend is running','version':'1.0.0'}
    
     return app