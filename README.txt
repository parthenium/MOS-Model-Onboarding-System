
1) Replace diagram with draw.io diagrams
2) 

Admin
 - Login / out / Change password / Forgot password
 - System management
   -  System configuration, Roles lookup
  
 - User management
   - User profile

 - Role Management
   - Assign, view, update role to the user

Test Lab
 
 - Login / out / Change password / Forgot password
 Test Admin
   OEM management
      Create, View, Update OEM
   Device Management
      Creat, View, Update Device
   Test Suie Management
      Create Test suite, View Test suite
   Reports
      OEM report
      Device Report
      Test Suite Report
      Audit log

 
 Test Manager
    View Test Results
    Review - Test result and update test result (pass/fail)

  Tester
    Upload test results, submit test results
    View test results

OEM
 - Login / out / Change password / Forgot password
Reports
 - Audit log
 - Test Report - View, Download
 - OEM Report - View 
 
Relationship between entities

  (1) OEM - (n) Devices - (m) Models - (x) Tests - (y) files 


User Types

 Admin
 Test Admin
 Test Manager
 Tester

Test entities
 Test# 
   Date, Purpose, Description, OEM, Device, Model

 Test suite (1) Test suite Id and Description, with initial verdict as NONE

 Test case  (m) each with test case id

 Test log   (n) Test log fine with txt, md, pcap, log files

 Testcase Result (Pass/Fail/Error/Inconclusive) for each test case

 This will automatically assign Test verdict (PASS - all test pass, Fail - if at least one test fail)


 =======
A)

1) Admin login
2) Create User
3) Assign Test Admin Role
4) Create Test Manager
5) Create Tester

B) Test Admin login
1. Create OEM (e.g. Sprash)
2. Create Device (e.g. Industrial CCTV)
3. Create Model (CCTV_v1234, CCRV234

C) Define Test suite
  SQTC Test suite
  20 - test cases - Id, Description, Purpose
  Each test case will have result : Config, log, pacap, screenshot


D) Tester
Create Test
  Test Id, Test number, Date/Time, Description. (2025 submission test)

Submit Result
  Each test case - submit logs

Submit Results to review

E) Test manager
 
View Test Result for specific test run
Select test case
View test results / logs / download
Submit Pass/Fail/Error/Inconclusive for each test case

When all test cases done, Release Test to Test Admin.

D) Test Admin
 - Final Approve test (as whole all test cases result)
 - OEM can see only Final Approved Test report

------
OEM Portal

1) Login
2) View Test port / download


  





 


