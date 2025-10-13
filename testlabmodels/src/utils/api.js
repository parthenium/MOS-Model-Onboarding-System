const API_BASE_URL='http://localhost:5000/api';

async function apiRequest(endpoint,options={} ){
  const url=`${API_BASE_URL}${endpoint}`;
  console.log('Making API request to:', url); 
  const config= {
    headers:{
      
      'Content-Type':'application/json',
      ...options.headers,

    },...options,
  };

    try{
      const response=await fetch(url, config);
      console.log('Response status:', response.status); 
      const data=await response.json();
      
      if (!response.ok){
        console.error('API Error Response:',data); 
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }
      
      return data;

    }catch (error){
        console.error('API request failed:',error);
        console.error('Request URL was:',url); 
        throw error;
      }
}

//authenticaton api
export const authAPI= {

  login:async (email,password)=> {
    return apiRequest('/auth/login', {
      method:'POST',
      body:JSON.stringify({ email, password }),
    });
  },

  logout:async()=>{
    return apiRequest('/auth/logout', {
      method:'POST',
    });
  },
  
  register: async(email,password,role='Tester')=>{
    return apiRequest('/auth/register', {
      method:'POST',

      body:JSON.stringify({email,password,role }),
    });
  },
};

//user api
export const usersAPI={

  getAll:async()=>{
    return apiRequest('/users/');
  },
  
  getById:async(id)=>{
    return apiRequest(`/users/${id}/`);
  },
  
  create:async(userData)=>{
    return apiRequest('/users/', {
      method:'POST',
      body:JSON.stringify(userData),
    });
  },

  
  update: async (id,userData)=> {
    return apiRequest(`/users/${id}`, {
      method:'PUT',
      body: JSON.stringify(userData),
    });

  },

  
  delete:  async(id)=> {
    return apiRequest(`/users/${id}`, {
      method:'DELETE',
    });
  },
};

//oems api
export const oemsAPI= {
  getAll:async ()=> {
    return apiRequest('/oems/');
  },
  
  getById:async(id) => {
    return apiRequest(`/oems/${id}/`);
  },
  
  create: async(oemData)=> {
    return apiRequest('/oems/',{
      method:'POST',
      body: JSON.stringify(oemData),
    });
  },


  
  update:async(id, oemData)=> {
    return apiRequest(`/oems/${id}`, {
      method:'PUT',
      body: JSON.stringify(oemData),
    });
   },
  
  delete: async(id)=> {
    return apiRequest(`/oems/${id}`, {
      method:'DELETE',
    });
  },
};

//devices aoi
export const devicesAPI={
  getAll: async()=>{
    return apiRequest('/devices/');
  },
  
  getById:async(id)=>{
    return apiRequest(`/devices/${id}/`);
   },
  

  create: async(deviceData)=>{
    return apiRequest('/devices/', {
      method: 'POST',
      body: JSON.stringify(deviceData),
    });
  },
  
  update:async(id, deviceData)=> {
    return apiRequest(`/devices/${id}`, {
      method: 'PUT',
      body: JSON.stringify(deviceData),
    });
  },
  
  delete:async(id)=>{
    return apiRequest(`/devices/${id}`, {
      method: 'DELETE',
    });
   },
};

//models API
export const modelsAPI={
  getAll: async()=>{
    return apiRequest('/models/');
  },
  
  getById:async(id)=>{
    return apiRequest(`/models/${id}/`);
  },
  

  create:async (modelData)=>  {
    return apiRequest('/models/',{
      method:'POST',
      body:JSON.stringify(modelData),
    });
   },
  
  update:async(id, modelData)=>{
    return apiRequest(`/models/${id}`, {
      method:'PUT',
      body: JSON.stringify(modelData),
    });
  },
  
  delete:async(id)=> {
    return apiRequest(`/models/${id}`, {
      method:'DELETE',

    });
  },
};

//testsuites API
export const testSuitesAPI={
  getAll:async ()=>{
    return apiRequest('/testsuites/');
  },
  
  getById:async(id)=> {
    return apiRequest(`/testsuites/${id}/`);
  },
  
  create:async(testSuiteData)=>{
    return apiRequest('/testsuites/',{
      method:'POST',
      body:JSON.stringify(testSuiteData),
    });

  },
  
  update:async(id, testSuiteData)=> {
    return apiRequest(`/testsuites/${id}`, {
      method: 'PUT',
      body: JSON.stringify(testSuiteData),
    });
   },


  
  delete: async(id)=>{
    return apiRequest(`/testsuites/${id}`, {
      method: 'DELETE',
    });
  },
};

//test runs API
export const testRunsAPI= {
  getAll:async()=>{
    return apiRequest('/testruns/');
  },
  
  getSubmitted:async()=>{
    return apiRequest('/testruns/submitted' );
  },
  

  getApproved:async()=> {
    return apiRequest('/testruns/approved');
  },

  
  getActive: async()=>{
    return apiRequest('/testruns/active');

  },

  
  getById:async(id)=>{
    return apiRequest(`/testruns/${id}/`);
  },
  
  create:async(testRunData)=>{
    return apiRequest('/testruns/', {
      method: 'POST',
      body: JSON.stringify(testRunData),

    });
  },
  
  update:async (id,testRunData)=> {
    return apiRequest(`/testruns/${id}`, {
      method:'PUT',
      body:JSON.stringify(testRunData),
    });
  },
  

  delete:async(id)=>{
    return apiRequest(`/testruns/${id}`, {
      method:'DELETE',
    });
  },
};

const api={
  auth:authAPI,
  users:usersAPI,
  oems:oemsAPI,
  devices:devicesAPI,
  models: modelsAPI,
  testSuites:testSuitesAPI,
  testRuns:testRunsAPI,
};

export default  api;