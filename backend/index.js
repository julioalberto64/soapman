process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const express = require('express');
const cors = require('cors');
const soap = require('soap');

const app = express();

app.use(cors());

app.use(express.json());

function parseMethods(description) {

const methods = [];

Object.keys(description).forEach((serviceName) => {

    const service = description[serviceName];

    Object.keys(service).forEach((portName) => {

        const port = service[portName];

        Object.keys(port).forEach((methodName) => {

            const method = port[methodName];

            methods.push({
                service: serviceName,
                port: portName,
                method: methodName,
                input: method.input || {},
                output: method.output || {}
            });

        });

    });

});

return methods;

}

app.post('/parse-wsdl', async (req, res) => {

try {

    const { wsdlUrl } = req.body;

    const client = await soap.createClientAsync(wsdlUrl);

    const description = client.describe();

    const methods = parseMethods(description);

    res.json({
        success: true,
        methods
    });

} catch (error) {

    res.status(500).json({
        success: false,
        error: error.message
    });

}

});

app.post('/execute', async (req, res) => {

try {

    const {
        wsdlUrl,
        method,
        params
    } = req.body;

    const client = await soap.createClientAsync(wsdlUrl);

    const [result] = await client[`${method}Async`](params);

    res.json({
        success: true,
        result
    });

} catch (error) {

    res.status(500).json({
        success: false,
        error: error.message
    });

}

});

app.listen(3000, () => {

console.log('SOAPMAN API running on port 3000');

});