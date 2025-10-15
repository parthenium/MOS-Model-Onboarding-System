import React, { useState, useEffect } from 'react';
import { FaEdit } from "react-icons/fa";
import { testRunsAPI, oemsAPI, devicesAPI, modelsAPI, testSuitesAPI } from '../utils/api';

export default function Tester({ currentUser }) {
  //form states
  const [deviceType, setDeviceType]=useState("");
  const [oem, setOem]= useState("");
  const [model, setModel]=useState("");
  const [description, setDescription]=useState("");

  //data states
  const [devices, setDevices]=useState([]);
  const [oems, setOems]=useState([]);
  const [models, setModels]=useState([]);
  const [loadedSuites, setLoadedSuites]=useState([]);
  const [expandedSuites, setExpandedSuites]=useState({});
  const [uploadedResults, setUploadedResults]=useState({});
  const [verdicts, setVerdicts] = useState({});
  
  //UI states
  const [filterDevice, setFilterDevice]=useState("");
  const [filterOem, setFilterOem] = useState("");
  const [filterModel, setFilterModel]=useState("");

  //loading all data on mount
  useEffect(()=>{
    const loadAllData=async () => {
      try {
        await Promise.all([
          loadOEMs(),
          loadDevices(), 
          loadModels()
        ]);
      } catch (err) {
        console.error('Error loading data:', err);
      }
    };
    
    loadAllData();
  }, []);



  const loadOEMs = async () => {
    try {
      const data = await oemsAPI.getAll();
      setOems(data?.map(oem => oem.name) || []);
    } catch (error) {
      console.error('Failed to load OEMs:', error);
    }
  };

  const loadDevices=async () => {
    try {
      const data=await devicesAPI.getAll();
      const deviceTypes = [...new Set(data?.map(device => device.deviceType) || [])];
      setDevices(deviceTypes);
    } catch (error) {
      console.error('Failed to load devices:', error);
    }
  };

  const loadModels=async ()=>{
    try {
      const data=await modelsAPI.getAll();
      setModels(data?.map(model => model.name) || []);
    } catch (error) {
      console.error('Failed to load models:', error);
    }
  };

  const handleLoadTemplate=async () => {
    if (!deviceType || !oem || !model) {
      alert("Select Device Type, OEM, and Model before loading.");
      return;
    }

    try {
      console.log('Attempting to load templates...');
      console.log('API Base URL:', 'http://localhost:5000/api');
      
      //loading templates from backend API using proper API utility
      const allTemplates = await testSuitesAPI.getAll();
      console.log('Templates loaded:', allTemplates);
      
      const templateData=allTemplates.find(template => template.device_type===deviceType);
      
      if (!templateData) {
        alert(`No template found for ${deviceType}. Available device types: ${allTemplates.map(t => t.device_type).join(', ')}`);
        return;
      }
      
      if (!templateData.test_cases || !templateData.test_cases.length) {
        alert(`Template found for ${deviceType} but it has no test cases.`);
        return;
      }

      const [oemsData, modelsData, devicesData]=await Promise.all([
        oemsAPI.getAll(),
        modelsAPI.getAll(),
        devicesAPI.getAll()
      ]);

      const oemData=oemsData.find(o => o.name===oem);
      const modelData=modelsData.find(m => m.name=== model);
      const deviceData=devicesData.find(d => d.deviceType === deviceType);

      //create draft test run in database immediately
      const draftRun={
        name: `DRAFT - ${deviceType} - ${oem} - ${model} Test Run`,
        deviceType: deviceType,
        oemId: oemData ? oemData.id : null,
        modelId: modelData ? modelData.id : null,
        deviceId: deviceData ? deviceData.id : null,
        testSuiteId: templateData.id,
        submittedBy: currentUser?.id,
        status: 'draft', // New status for incomplete work
        results: templateData.test_cases.map(testCase =>({
          ...testCase,
          verdict: null,
          files: []
        })),
        keepVisible:false
      };

      const savedDraft=await testRunsAPI.create(draftRun);

      setLoadedSuites((prev)=> [
        ...prev,
        { 
          deviceType, 
          oem, 
          model, 
          data: templateData.test_cases, 
          description,
          testSuiteId: templateData.id, //storing the template ID for submission
          draftId: savedDraft.id
        }
      ]);

      setExpandedSuites((prev) => ({
        ...prev,
        [`${deviceType}-${oem}-${model}`]: false
      }));

      setDeviceType("");
      setOem("");
      setModel("");
      setDescription("");
    } catch (error) {
      console.error('Failed to load template:', error);
      alert('Failed to load template. Please try again.');
    }
  };

  function handleResultFileChange(e, suiteIndex, rowIndex) {
    const files=Array.from(e.target.files);
    if (files.length > 0){
      const fileObjects=files.map(file=> ({
        name: file.name,
        uploadedBy: currentUser?.email || 'Unknown'
      }));

      setUploadedResults(prev=> ({
        ...prev,
        [suiteIndex]: {
          ...(prev[suiteIndex] || {}),
          [rowIndex]: [
            ...(prev[suiteIndex]?.[rowIndex] || []),
            ...fileObjects
          ]
        }
      }));

      const suite=loadedSuites[suiteIndex];
      if (suite.draftId && !suite.isSubmitted) {
        setTimeout(() => autoSaveDraft(suiteIndex), 500); 
      }
    }
  }

  //autosaving function when verdicts change
  const handleVerdictChange=async (suiteIndex, rowIndex, verdict) => {
    const suite = loadedSuites[suiteIndex];
    
    //updating local state
    setVerdicts(prev => ({
      ...prev,
      [suiteIndex]: {
        ...(prev[suiteIndex] || {}),
        [rowIndex]: verdict
      }
    }));

    //auto-save to database if draft exists and not submitted
    if (suite.draftId && !suite.isSubmitted) {
      if (window.autoSaveTimeouts && window.autoSaveTimeouts[suiteIndex]) {
        clearTimeout(window.autoSaveTimeouts[suiteIndex]);
      }
      
      //initializing timeouts object if it doesn't exist
      if (!window.autoSaveTimeouts) {
        window.autoSaveTimeouts={};
      }
      
      
      window.autoSaveTimeouts[suiteIndex]=setTimeout(() => {
        autoSaveDraft(suiteIndex);
        delete window.autoSaveTimeouts[suiteIndex];
      }, 1000); //increased timeout to ensure all changes are captured
    }
  };

  const autoSaveDraft=async (suiteIndex) => {
    const suite=loadedSuites[suiteIndex];
    if (!suite.draftId || suite.isSubmitted) return;
    
    try {
      //getting the current state at the time of saving
      const files=uploadedResults[suiteIndex] || {};
      const suiteVerdicts=verdicts[suiteIndex] || {};

      const updatedResults=suite.data.map((row, idx) => {
        const rowFiles=files[idx] || [];

        return {
          ...row,
          verdict:suiteVerdicts[idx] || null,
          files:rowFiles
        };
      });

      await testRunsAPI.update(suite.draftId, {
        results:updatedResults,
        status:'draft'
      });
    } catch (error) {
      console.error('Failed to auto-save draft:', error);
    }
  };

  const handleSubmitSuite=async (suiteIndex) => {
    const suite=loadedSuites[suiteIndex];
    const files=uploadedResults[suiteIndex] || {};
    const suiteVerdicts=verdicts[suiteIndex] || {};

    //validation tocheck if all test cases have files and verdicts
    const missingFiles=[];
    const missingVerdicts= [];

    suite.data.forEach((testCase, rowIndex)=> {
      const rowFiles=files[rowIndex] || [];
      const verdict=suiteVerdicts[rowIndex];

      if (!rowFiles || rowFiles.length===0) {
        missingFiles.push(rowIndex + 1);
      }

      if (!verdict || verdict==="") {
        missingVerdicts.push(rowIndex+1);
      }
    });

    if (missingFiles.length > 0 || missingVerdicts.length > 0) {
      let errorMessage="Cannot submit test suite. Please complete the following:\n\n";
      
      if (missingFiles.length > 0) {
        errorMessage+=`Missing files for test case(s): ${missingFiles.join(', ')}\n`;
      }
      
      if (missingVerdicts.length > 0) {
        errorMessage+=`Missing verdicts for test case(s): ${missingVerdicts.join(', ')}\n`;
      }
      
      alert(errorMessage);
      return;
    }

    try {
      const [oemsData, modelsData, devicesData]=await Promise.all([
        oemsAPI.getAll(),
        modelsAPI.getAll(),
        devicesAPI.getAll()
      ]);

      const oem=oemsData.find(o => o.name===suite.oem);
      const model= modelsData.find(m => m.name=== suite.model);
      const device = devicesData.find(d => d.deviceType === suite.deviceType);

      if (!oem) {
        alert(`OEM "${suite.oem}" not found in system.`);
        return;
      }
      if (!model) {
        alert(`Model "${suite.model}" not found in system.`);
        return;
      }
      if (!device) {
        alert(`Device "${suite.deviceType}" not found in system.`);
        return;
      }
      if (!suite.testSuiteId) {
        alert(`Test suite ID is missing. Please reload the template and try again.`);
        return;
      }

      const testCases=suite.data.map((row, rowIndex) => {
        const rowFiles= files[rowIndex] || [];
        const filesWithUploader = rowFiles.map(file => ({
          name: file.name,
          uploadedBy: currentUser?.email || 'Unknown'
        }));

        return {
          ...row,
          verdict: suiteVerdicts[rowIndex] || "not selected",
          files: filesWithUploader,
        };
      });

      //updateing existing draft instead of creating new test run
      await testRunsAPI.update(suite.draftId, {
        name:`${suite.deviceType} - ${suite.oem} - ${suite.model} Test Run`,
        status:'submitted',
        results:testCases,
        keepVisible:true,
        submittedAt:new Date().toISOString() 
      });
      
      //updating local state to mark as submitted
      setLoadedSuites(prev => prev.map((s, idx) => 
        idx===suiteIndex ? { ...s, isSubmitted: true, submittedAt: new Date() } : s
      ));
      
      alert(`Results submitted successfully for ${suite.deviceType} → ${suite.oem} → ${suite.model}`);
      
  
    } catch (error) {
      console.error('Failed to submit test run:', error);
      alert(`Failed to submit test results. Please try again.`);
    }
  };

  //loading existing drafts on component mount
  useEffect(() => {
    const loadDrafts = async () => {
      if (!currentUser?.id) return;
      
      try {
        const allRuns = await testRunsAPI.getAll();

        //sshow all test runs for collaborative environment, excluding archived ones
        const userRuns = allRuns.filter(run => 
          (run.status==='draft' || run.status === 'submitted') && run.status !== 'archived'
        );

        //converting database runs back to component state
        const runsToLoad=userRuns.map(run => {
          return {
            deviceType: run.deviceType,
            oem: run.oemName,
            model: run.modelName,
            data: (run.results || []).map(result => {
              //cleaning the result object to remove non-displayable fields
              const cleanResult ={ ...result };
              delete cleanResult.verdict;
              delete cleanResult.files;
              return cleanResult;
            }),
            description: run.description,
            testSuiteId: run.testSuiteId,
            draftId: run.id,
            isSubmitted: run.status==='submitted',
            submittedAt: run.status==='submitted' ? new Date(run.updatedAt || run.createdAt) : null,
            createdBy: run.submittedBy
          };
        });

        setLoadedSuites(runsToLoad);

        const restoredFiles = {};
        const restoredVerdicts = {};

        userRuns.forEach((run, suiteIndex) => {
          if (run.results && Array.isArray(run.results)) {
            run.results.forEach((testCase, rowIndex) => {
              if (testCase.verdict) {
                if (!restoredVerdicts[suiteIndex]) restoredVerdicts[suiteIndex] = {};
                restoredVerdicts[suiteIndex][rowIndex] = testCase.verdict;
              }

              if (testCase.files && testCase.files.length > 0) {
                if (!restoredFiles[suiteIndex]) restoredFiles[suiteIndex] = {};
                
                restoredFiles[suiteIndex][rowIndex] = testCase.files.map(file => {
                  if (typeof file === 'string') {
                    return {
                      name: file,
                      uploadedBy: 'Unknown'
                    };
                  } else if (typeof file === 'object' && file !== null) {
                    return {
                      name: file.name || 'Unknown file',
                      uploadedBy: file.uploadedBy || 'Unknown'
                    };
                  } else {
                    return {
                      name: 'Unknown file',
                      uploadedBy: 'Unknown'
                    };
                  }
                });
              }
            });
          }
        });

        setUploadedResults(restoredFiles);
        setVerdicts(restoredVerdicts);

      } catch (error) {
        console.error('Failed to load drafts:', error);
      }
    };

    loadDrafts();
  }, [currentUser]);

  async function handleRemoveSuite(suiteIndex, showConfirmation = true) {
    const suite = loadedSuites[suiteIndex];

    if (showConfirmation) {
      const confirmDelete = window.confirm(
        `Are you sure you want to remove the test suite for:\n${suite.deviceType} → ${suite.oem} → ${suite.model}?`
      );
      if (!confirmDelete) return;
    }

    if (suite.draftId) {
      try {
        //fetch the latest test run to check its status
        const testRun = await testRunsAPI.getById(suite.draftId);

        if (testRun.status === 'draft') {
          //hard delete for drafts
          await testRunsAPI.delete(suite.draftId);
        } else if (['submitted', 'approved'].includes(testRun.status)) {
          //soft delete (archive) for submitted/approved
          await testRunsAPI.update(suite.draftId, {
            status: 'archived',
          });
        }
      } catch (error) {
        console.error('Failed to remove test run:', error);
      }
    }

  //removing from UI only
  setLoadedSuites((prev) => prev.filter((_, idx) => idx !== suiteIndex));
  setUploadedResults((prev) => {
    const copy = { ...prev };
    delete copy[suiteIndex];
    return copy;
  });
  setVerdicts(prev => {
    const copy = { ...prev };
    delete copy[suiteIndex];
    return copy;
  });
}

  function toggleDescriptionEdit(index) {
    setLoadedSuites(prev => prev.map((suite, i) => {
      if (i === index) {
        return { ...suite, editingDescription: !suite.editingDescription };
      }
      return suite;
    }));
  }

  function handleDescriptionChange(index, newDescription) {
    setLoadedSuites(prev => prev.map((suite, i) => {
      if (i === index) {
        return { ...suite, description: newDescription };
      }
      return suite;
    }));
  }


  function toggleExpand(suite) {
    const key = `${suite.deviceType}-${suite.oem}-${suite.model}`;
    setExpandedSuites((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  }

  //dropdown filters
  const filteredSuites = loadedSuites.filter((suite) => {
    return (
      (!filterDevice || suite.deviceType === filterDevice) &&
      (!filterOem || suite.oem === filterOem) &&
      (!filterModel || suite.model === filterModel)
    );
  });

  return (
  <div className="tester-page">
    <h2 className="page-title">Start a Test</h2>

    {/*template loading*/}
    <div className="template-loader">
      <select value={deviceType} onChange={(e) => setDeviceType(e.target.value)}>
        <option value="">-- Select Device Type --</option>
        {devices.map((dev) => (
          <option key={dev} value={dev}>{dev}</option>
        ))}
      </select>

      <select className="ml-10" value={oem} onChange={(e) => setOem(e.target.value)}>
        <option value="">-- Select OEM --</option>
        {oems.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>

      <select className="ml-10" value={model} onChange={(e) => setModel(e.target.value)}>
        <option value="">-- Select Model --</option>
        {models.map((m) => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>
      

      <button className="button-primary ml-10" onClick={handleLoadTemplate}>
        Load Template
      </button>
    </div>

    {/*filters for loaded suites */}
    {loadedSuites.length > 0 && (
      <div className="suite-filters">
        <h4>Filter Loaded Suites</h4>

        {/*giltering device */}
        <select
          value={filterDevice}
          onChange={(e) => {
            setFilterDevice(e.target.value);
            setFilterOem("");
            setFilterModel("");
          }}
        >
          <option value="">All Devices</option>
          {[...new Set(loadedSuites.map(s => s.deviceType))].map((dev) => (
            <option key={dev} value={dev}>{dev}</option>
          ))}
        </select>

        {/*fltering OEM */}
        <select
          className="ml-10"
          value={filterOem}
          onChange={(e) => {
            setFilterOem(e.target.value);
            setFilterModel("");
          }}
        >
          <option value="">All OEMs</option>
          {[...new Set(
            loadedSuites
              .filter(s => !filterDevice || s.deviceType===filterDevice)
              .map(s => s.oem)
          )].map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>

        {/*filetring models*/}
        <select
          className="ml-10"
          value={filterModel}
          onChange={(e)=>setFilterModel(e.target.value)}
        >
          <option value="">All Models</option>
          {[...new Set(
            loadedSuites
              .filter(s =>(!filterDevice || s.deviceType===filterDevice) &&
                           (!filterOem || s.oem=== filterOem))
              .map(s => s.model)
          )].map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>
    )}

    {/*loaded suites */}
    {filteredSuites.map((suite, suiteIndex) => {
      const key=`${suite.deviceType}-${suite.oem}-${suite.model}`;
      const isExpanded = expandedSuites[key];

      return (
        <div className="suite-card" key={key}>
          <div className="suite-card-header">
            <div style={{ display:'flex',alignItems:'center',gap: '10px' }}>
              <h3>{suite.deviceType} → {suite.oem} → {suite.model}</h3>
              {suite.isSubmitted && (
                <span 
                  style={{ 
                    backgroundColor: '#28a745', 
                    color: 'white', 
                    padding: '4px 8px', 
                    borderRadius: '4px', 
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                >
                  SUBMITTED
                </span>
              )}
            </div>

            {suite.description && (
              <div className="suite-description" style={{ marginTop: 4, fontStyle: "italic", color: "#555" }}>
                {suite.description}
              </div>
            )}

            <div>
              <button
                className={`btn-toggle ${isExpanded ? "expanded" : ""}`}
                onClick={() => toggleExpand(suite)}
              >
                {isExpanded ? "Collapse" : "Expand"}
              </button>

              <button
                className="btn-remove"
                onClick={() => handleRemoveSuite(suiteIndex)}
              >
                Remove
              </button>
            </div>
          </div>

          {/* Table */}
          {isExpanded && (
            <>
               <div style={{ marginBottom: 10 }}>
                <strong>Description:</strong>
                {suite.editingDescription ? (
                  <>
                    <textarea
                      value={suite.description || ""}
                      onChange={(e) => handleDescriptionChange(suiteIndex, e.target.value)}
                      rows={3}
                      style={{ width: "100%", marginTop: 4 }}
                    />
                    <button onClick={() => toggleDescriptionEdit(suiteIndex)}>Save</button>
                  </>
                ) : (
                  <>
                    <p style={{ fontStyle: "italic", color: "#555" }}>
                      {suite.description || "No description yet."}
                    </p>
                    <button onClick={() => toggleDescriptionEdit(suiteIndex)}><FaEdit /></button>
                  </>
                )}
              </div>
              <table className="testsuite-table mt-15">
                <thead>
                  <tr>
                    {Object.keys(suite.data[0]).map((key) => (
                      <th key={key}>{key}</th>
                    ))}
                    <th>Upload Result</th>
                    <th>Verdict</th>
                  </tr>
                </thead>
                <tbody>
                  {suite.data.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {Object.values(row).map((value, colIndex) => (
                        <td key={colIndex}>
                          {typeof value === 'object' && value !== null 
                            ? JSON.stringify(value) 
                            : String(value || '')
                          }
                        </td>
                      ))}
                      <td>
                        <input
                          type="file"
                          multiple 
                          onChange={(e) => handleResultFileChange(e, suiteIndex, rowIndex)}
                        />
                        {uploadedResults[suiteIndex]?.[rowIndex]?.length > 0 && (
                          <ul style={{ margin: 0, paddingLeft: 16 }}>
                            {uploadedResults[suiteIndex][rowIndex].map((file, i) => {
                              const fileName = (file && typeof file === 'object' && file.name) 
                                ? file.name 
                                : (typeof file==='string' ? file : 'Unknown file');
                              
                              const uploader=(file && typeof file === 'object'&&file.uploadedBy) 
                                ? file.uploadedBy 
                                : 'Unknown';

                              return (
                                <li key={i} style={{ fontSize: "90%" }}>
                                  {fileName} - {uploader}
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </td>
                      <td>
                        <select
                          value={verdicts[suiteIndex]?.[rowIndex] || ""}
                          onChange={(e)=>{
                            handleVerdictChange(suiteIndex, rowIndex, e.target.value);
                          }}
                        >
                          <option value="">-- select verdict --</option>
                          <option value="pass">Pass</option>
                          <option value="fail">Fail</option>
                          <option value="inconclusive">Inconclusive</option>
                          <option value="error">Error</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <button
                className={`button-secondary mt-10 ${suite.isSubmitted ? 'disabled' : ''}`}
                onClick={()=>!suite.isSubmitted && handleSubmitSuite(suiteIndex)}
                disabled={suite.isSubmitted}
                style={{
                  backgroundColor: suite.isSubmitted ? '#6c757d' : undefined,
                  cursor:suite.isSubmitted ? 'not-allowed' : 'pointer',
                  opacity:suite.isSubmitted ? 0.7 : 1
                }}
              >
                {suite.isSubmitted ? `✓ Results Submitted for ${suite.model}` : `Submit Results for ${suite.model}`}
              </button>
            </>
          )}
        </div>
      );
    })}
  </div>
);
}



