Installation: 

1. Clone this repository- git clone https://github.com/parthenium/Model-Onboarding-Syetem



2. cd to backend directory
     
     a) uncomment last two lines of init_db.py
   
     b) open pgAdmin and create a new database with any name. copy the database name.
   
     c) create a .env file under the backend directory and add the following enovironment variables as it is:

          DATABASE_URL=postgresql://postgres:yourpassword@localhost:port/database_name_you_copied

          #development settings
          FLASK_ENV=development
          FLASK_DEBUG=True

     d) create a virtual environment in the backend directory- python -m venv venv and activate it - venv\Scripts\Activate

     e) next install the dependencies for the backend from the requirements.txt file - pip install -r requirements.txt

     f) after this is done run while being in the virtual environment - python init_db.py

     g) comment thos two lines out again, the ones we uncommented on step a.

     h) after this run - python app.py

   This should start the backend on port 5000 in development mode.


4. open another terminal and cd to testlabmodels directory.
   
     a) run npm install here.
   
     b) after install run npm start
   

   This should start the frontend on port 3000.



           
           
