from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
import bcrypt

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users' #only admin has permission to create new  users
    
    id=db.Column(db.Integer, primary_key=True)
    email=db.Column(db.String(120), unique=True, nullable=False)
    password=db.Column(db.String(255), nullable=False)
    role=db.Column(db.String(50), nullable=False) #can be either of admin, testadmin, testmanager or tester
    password_set=db.Column(db.Boolean, default=True)
    created_at= db.Column(db.DateTime, default=datetime.utcnow)
    updated_at=db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def set_password(self, pwd):
        if isinstance(pwd, str):
            pwd = pwd.encode('utf-8')
        salt = bcrypt.gensalt()
        self.password = bcrypt.hashpw(pwd, salt).decode('utf-8')
    
    def check_password(self, pwd):

        if isinstance(pwd, str):
            pwd = pwd.encode('utf-8')
        if isinstance(self.password, str):
            stored_password = self.password.encode('utf-8')
        else:
            stored_password = self.password
        return bcrypt.checkpw(pwd, stored_password)
    
    def to_dict(self):
        return {
            'id':self.id,
            'email':self.email,
            'role':self.role,
            'passwordSet':self.password_set,
            'createdAt':self.created_at.isoformat() if self.created_at else None,
            'updatedAt':self.updated_at.isoformat() if self.updated_at else None
        }

class OEM(db.Model):
    __tablename__= 'oems'
    id=db.Column(db.Integer, primary_key=True)
    name= db.Column(db.String(100), unique=True, nullable=False)
    description=db.Column(db.Text)
    created_at=db.Column(db.DateTime, default=datetime.utcnow)
    updated_at=db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    #relationship tying device type and model to an oem
    devices = db.relationship('Device', backref='oem', lazy=True, cascade='all, delete-orphan')
    models = db.relationship('Model', backref='oem', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name':self.name,
            'description':self.description,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
            'updatedAt':self.updated_at.isoformat() if self.updated_at else None
        }

class Device(db.Model):
    
    __tablename__= 'devices'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    device_type=db.Column(db.String(100), nullable=False)
    oem_id= db.Column(db.Integer, db.ForeignKey('oems.id'), nullable=False)
    description =db.Column(db.Text)
    created_at=db.Column(db.DateTime, default=datetime.utcnow)
    updated_at=db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    #relationship to access all models belonging to a particular devicetype in databse
    models = db.relationship('Model',backref='device', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'deviceType': self.device_type,
            'oemId':self.oem_id,
            'oemName':self.oem.name if self.oem else None,
            'description': self.description,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
            'updatedAt':self.updated_at.isoformat() if self.updated_at else None
        }

class Model(db.Model):
    __tablename__= 'models'
    
    id=db.Column(db.Integer, primary_key=True)
    name=db.Column(db.String(100), nullable=False)
    oem_id=db.Column(db.Integer, db.ForeignKey('oems.id'), nullable=False)
    device_id= db.Column(db.Integer, db.ForeignKey('devices.id'), nullable=False)
    version=db.Column(db.String(50))
    description=db.Column(db.Text)
    created_at=db.Column(db.DateTime, default=datetime.utcnow)
    updated_at=db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'oemId':self.oem_id,
            'oemName': self.oem.name if self.oem else None,
            'deviceId': self.device_id,
            'deviceName': self.device.name if self.device else None,
            'version': self.version,
            'description':self.description,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
            'updatedAt':self.updated_at.isoformat() if self.updated_at else None
        }

class TestSuite(db.Model):

    __tablename__= 'test_suites'
    
    id=db.Column(db.Integer, primary_key=True)
    name=db.Column(db.String(100), nullable=False)
    description=db.Column(db.Text)
    device_type=db.Column(db.String(100), nullable=False)  
    test_cases= db.Column(db.JSON)  
    created_by=db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at=db.Column(db.DateTime, default=datetime.utcnow)
    updated_at= db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    #creator here is the testadmin who created the testsuite
    creator= db.relationship('User', backref='created_test_suites')  


    #connects a testsuite to all testruns that use its template
    test_runs=db.relationship('TestRun', backref='test_suite', lazy=True) 
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'device_type': self.device_type,  
            'test_cases':self.test_cases,    
            'createdBy': self.created_by,
            'creatorEmail': self.creator.email if self.creator else None,
            'createdAt':self.created_at.isoformat() if self.created_at else None,
            'updatedAt': self.updated_at.isoformat() if self.updated_at else None
        }

class TestRun(db.Model):
    __tablename__='test_runs'
    
    id=db.Column(db.Integer, primary_key=True)
    name=db.Column(db.String(100),nullable=False)
    status=db.Column(db.String(50), default='submitted')  
    device_type= db.Column(db.String(100),nullable=False)
    oem_id=db.Column(db.Integer,db.ForeignKey('oems.id'),nullable=False)
    model_id=db.Column(db.Integer,db.ForeignKey('models.id'),nullable=False)
    test_suite_id=db.Column(db.Integer, db.ForeignKey('test_suites.id'), nullable=False)
    submitted_by=db.Column(db.Integer,db.ForeignKey('users.id'),nullable=False)
    keep_visible=db.Column(db.Boolean,default=False)
    results=db.Column(db.JSON)
    uploaded_files= db.Column(db.JSON)  
    created_at=db.Column(db.DateTime,default=datetime.utcnow)
    updated_at= db.Column(db.DateTime,default=datetime.utcnow,onupdate=datetime.utcnow)
    
    
    oem=db.relationship('OEM',backref='test_runs')
    model=db.relationship('Model',backref='test_runs')
    submitter= db.relationship('User', backref='submitted_test_runs')
    
    def to_dict(self):
        return {
            'id':self.id,
            'name':self.name,
            'status':self.status,
            'deviceType':self.device_type,
            'oemId':self.oem_id,
            'oem':self.oem.name if self.oem else None,
            'modelId':self.model_id,
            'model': self.model.name if self.model else None,
            'testSuiteId':self.test_suite_id,
            'testSuiteName':self.test_suite.name if self.test_suite else None,
            'submittedBy':self.submitted_by,
            'submitterEmail': self.submitter.email if self.submitter else None,
            'keepVisible':self.keep_visible,
            'results':self.results,
            'uploadedFiles':self.uploaded_files,
            'createdAt':self.created_at.isoformat() if self.created_at else None,
            'updatedAt':self.updated_at.isoformat() if self.updated_at else None
        }