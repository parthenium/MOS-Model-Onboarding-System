"""
database initialization script for the flask app

NOTE: THIS FILE IS COMMENNTED OUT FOR SAFETY 
this script was used for initial database setup and is now commented out to prevent overlaps


"""


from app import create_app
from app.models import db, User, OEM, Device, Model, TestSuite, TestRun

def init_database():
    """Initialize database with tables and seed data"""
    app = create_app()
    
    with app.app_context():
        #creating all tables
        print("Creating database tables...")
        db.create_all()
        
        #checking if data already exists
        if User.query.first():
            print("Database already contains data. Skipping seed data creation.")
            return
        
        admin1 = User(
            email="admin1@lab.com",
            password="",  
            role="Admin",
            password_set=True
        )
        admin1.set_password("12345")  
        
        admin2=User(
            email="admin2@lab.com", 
            password="",
            role="Admin",
            password_set=True
        )
        admin2.set_password("pass123")
        
        test_admin= User(
            email="testadmin@lab.com",
            password="",
            role="TestAdmin", 
            password_set=True
        )
        test_admin.set_password("test123")
        
        tester=User(
            email="tester@lab.com",
            password="",
            role="Tester",
            password_set=True
        )
        tester.set_password("tester123")
        
        test_manager=User(
            email="manager@lab.com",
            password="",
            role="TestManager",
            password_set=True
        )
        test_manager.set_password("manager123")
        
        db.session.add_all([admin1, admin2, test_admin, tester, test_manager])
        
        #create sample oems
        print("Creating sample OEMs...")
        sparsh=OEM(name="Sparsh", description="Consumer electronics manufacturer")
        spycam= OEM(name="SpyCam", description="CCTV manufacturers")
        bhalla_electronix=OEM(name="Bhalla Electronics", description="Tech Products company")
        
        db.session.add_all([sparsh, spycam, bhalla_electronix])
        db.session.flush()  
        
        
        print("Creating sample devices...")
        fa=Device(
            name="FA", 
            device_type="Fire Alarm", 
            oem_id=sparsh.id,
            description="Sparsh Fire Alarm"
        )
        
        cctv=Device(
            name="CCTV", 
            device_type="CCTV", 
            oem_id=spycam.id,
            description="SpyCam CCTV Camera"
        )

        
        dev3=Device(
            name="dev3", 
            device_type="dev 3", 
            oem_id=bhalla_electronix.id,
            description="Tech product of Bhalla Electronics"
        )
        
        db.session.add_all([fa, cctv, dev3])
        db.session.flush()
        
        
        print("Creating sample models...")
        fa1=Model(
            name="FA1", 
            oem_id=sparsh.id, 
            device_id=fa.id,
            version="14.0",
            description= "Latest Fire Alarm"
        )
        
        cctv1=  Model(
            name="CCTV1", 
            oem_id=spycam.id, 
            device_id=cctv.id,
            version= "5th",
            description= "Imporved quality of feed"
        )
        
        mod3=Model(
            name="MOD1", 
            oem_id=bhalla_electronix.id, 
            device_id=dev3.id,
            version="7.0",
            description= "new patented product of bhallas"
        )
        
        db.session.add_all([fa1, cctv1, mod3])
        db.session.flush()
        
        
        
        print("Creating sample test suites...")
        fire_alarm_tests = TestSuite(
            name="Fire Alarm Basic Tests",
            description="Basic test suite for fire alarm functionality",
            device_type="Fire Alarm",  
            created_by=test_admin.id,
            test_cases=[
                {"testCase": "Smoke Detection", "description": "Verify smoke detection functionality"},
                {"testCase": "Heat Sensor", "description": "Test heat sensor accuracy"},
                {"testCase": "Alarm Sound", "description": "Verify alarm sound levels"}
            ]
        )
        
        cctv_tests = TestSuite(
            name="CCTV Basic Tests",
            description="Basic test suite for CCTV functionality", 
            device_type="CCTV",  
            created_by=test_admin.id,
            test_cases=[
                {"testCase": "Video Quality", "description": "Test video recording quality"},
                {"testCase": "Night Vision", "description": "Verify night vision capabilities"},
                {"testCase": "Motion Detection", "description": "Test motion detection alerts"}
            ]
        )
        
        audio_tests = TestSuite(
            name="Audio Device Tests",
            description="Basic test suite for audio device functionality",
            device_type="Audio",  
            created_by=test_admin.id,
            test_cases=[
                {"testCase": "Audio Quality", "description": "Test audio recording quality"},
                {"testCase": "Volume Control", "description": "Verify volume adjustment"},
                {"testCase": "Frequency Response", "description": "Test frequency range"}
            ]
        )
        
        db.session.add_all([fire_alarm_tests, cctv_tests, audio_tests])
        
        #commiting all changes
        db.session.commit()
        print("Database initialized successfully")
        print("Sample data created")
        
        #printing login credentials
        print("DEFAULT LOGIN CREDENTIALS:")
        print("="*50)
        print("Admin 1: admin1@lab.com / 12345")
        print("Admin 2: admin2@lab.com / pass123")
        print("Test Admin: testadmin@lab.com / test123")
        print("Tester: tester@lab.com / tester123")
        print("Test Manager: manager@lab.com / manager123")


#uncomment the lines below only if you need to completely reset the database


# if __name__ == "__main__":
#     init_database()