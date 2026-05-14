import { useState } from 'react'
import axios from 'axios'
import Editor from '@monaco-editor/react'
import './App.css'

function App() {

  const [wsdlUrl, setWsdlUrl] = useState(
    'https://www.banguat.gob.gt/variables/ws/TipoCambio.asmx?wsdl'
  )

  const [methods, setMethods] = useState([])

  const [selectedMethod, setSelectedMethod] = useState(null)

  const [methodParams, setMethodParams] = useState({})

  const [responseData, setResponseData] = useState(null)

  const [loading, setLoading] = useState(false)

  const [search, setSearch] = useState('')

  const [activeTab, setActiveTab] = useState('params')

  const loadWsdl = async () => {

    try {

      setLoading(true)

      const response = await axios.post(
        'http://localhost:3000/parse-wsdl',
        {
          wsdlUrl
        }
      )

      if (response.data.methods) {

        const uniqueMethods = []

        const seen = new Set()

        response.data.methods.forEach((m) => {

          if (!seen.has(m.method)) {

            seen.add(m.method)

            uniqueMethods.push(m)

          }

        })

        setMethods(uniqueMethods)

      }

    } catch (error) {

      console.error(error)

      alert('Error loading WSDL')

    } finally {

      setLoading(false)

    }

  }

  const selectMethod = (method) => {

    setSelectedMethod(method)

    const initialParams = {}

    if (method.input) {

      Object.keys(method.input).forEach((param) => {

        initialParams[param] = ''

      })

    }

    setMethodParams(initialParams)

  }

  const executeMethod = async () => {

    try {

      setLoading(true)

      const response = await axios.post(
        'http://localhost:3000/execute',
        {
          wsdlUrl,
          method: selectedMethod.method,
          params: methodParams
        }
      )

      setResponseData(response.data)

    } catch (error) {

      console.error(error)

      alert('Error executing SOAP request')

    } finally {

      setLoading(false)

    }

  }

  const filteredMethods = methods.filter((m) => {

    return m.method
      .toLowerCase()
      .includes(search.toLowerCase())

  })

  return (

    <div className="app">

      <div className="sidebar">

        <div className="logo">

          SOAPMAN

        </div>

        <input
          className="search"
          type="text"
          placeholder="Search methods..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="method-list">

          {

            filteredMethods.map((method, index) => (

              <div
                key={index}
                className={
                  selectedMethod &&
                  selectedMethod.method === method.method
                    ? 'method active'
                    : 'method'
                }
                onClick={() => selectMethod(method)}
              >

                {method.method}

              </div>

            ))

          }

        </div>

      </div>

      <div className="main">

        <div className="request-bar">

          <div className="method-type">

            SOAP

          </div>

          <input
            className="url-input"
            type="text"
            value={wsdlUrl}
            onChange={(e) => setWsdlUrl(e.target.value)}
          />

          <button
            className="load-btn"
            onClick={loadWsdl}
          >

            Load WSDL

          </button>

          <button
            className="send-btn"
            onClick={executeMethod}
            disabled={!selectedMethod}
          >

            {
              loading
                ? 'Sending...'
                : 'Send'
            }

          </button>

        </div>

        <div className="tabs">

          <div
            className={
              activeTab === 'params'
                ? 'tab active-tab'
                : 'tab'
            }
            onClick={() => setActiveTab('params')}
          >
            Params
          </div>

          <div
            className={
              activeTab === 'response'
                ? 'tab active-tab'
                : 'tab'
            }
            onClick={() => setActiveTab('response')}
          >
            Response
          </div>

        </div>

        <div className="workspace">

          <div className="request-panel">

            {

              !selectedMethod && (

                <div className="empty">

                  Select a SOAP method

                </div>

              )

            }

            {

              selectedMethod && (

                <>

                  <div className="panel-title">

                    {selectedMethod.method}

                  </div>

                  {

                    Object.keys(methodParams).length === 0 && (

                      <div className="empty-params">

                        No parameters required

                      </div>

                    )

                  }

                  {

                    Object.keys(methodParams).map((param) => (

                      <div
                        key={param}
                        className="param-group"
                      >

                        <label>

                          {param}

                        </label>

                        <input
                          type="text"
                          value={methodParams[param]}
                          placeholder="Enter value"
                          onChange={(e) =>
                            setMethodParams({
                              ...methodParams,
                              [param]: e.target.value
                            })
                          }
                        />

                      </div>

                    ))

                  }

                </>

              )

            }

          </div>

          <div className="response-panel">

            <div className="response-header">

              <div className="response-title">

                Response

              </div>

              {

                responseData && (

                  <div className="status success">

                    200 OK

                  </div>

                )

              }

            </div>

            <Editor
              height="100%"
              defaultLanguage="json"
              theme="vs-dark"
              value={
                responseData
                  ? JSON.stringify(responseData, null, 2)
                  : '// SOAP response will appear here'
              }
              options={{
                minimap: {
                  enabled: false
                },
                fontSize: 14,
                readOnly: true,
                scrollBeyondLastLine: false
              }}
            />

          </div>

        </div>

      </div>

    </div>

  )

}

export default App