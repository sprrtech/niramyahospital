import axios from "axios";

const configData = {
    "senderId": "NIRAHO",
    "is_Unicode": true,
    "is_Flash": false,
    "dataCoding": 0,
    "message": "Dear {#var#}, your OPD appointment with Dr. {#var#} is on {#var#}. Call 9719019032 for queries. Niramya Hospital",
    "mobileNumbers": "919198330395",
    "templateId": "1707173623739498839",
    "apiKey": "JeH65Put7EUqZT2rqlHU4rse7wY7N/aVm8HPGmJw7Y8=",
    "clientId": "8462d55e-7810-4ccc-a521-f54b306c97cb"
}
//  Dear {#var#}, your OPD appointment with Dr. {#var#} is on {#var#}. Call {#var#} for queries. Niramya Hospital

const sendSMS = async (recipientNumber, appointmantDate, doctorName, patientName) => {
    let messageContent = configData.message
    messageContent = messageContent
    .replace('{#var#}', patientName)
    .replace('{#var#}', doctorName)
    .replace('{#var#}', appointmantDate)
    .replace('Dr.', '');
    try {
        const url = 'https://api.mylogin.co.in/api/v2/SendSMS';
        const response = await axios.post(url, { ...configData, message: messageContent, mobileNumbers: `91${recipientNumber}`});

        if (response.data) {
            console.log('Message sent successfully:', response.data);
        }
    } catch (error) {
        console.error('Error sending SMS:', error);
    }
};

export default sendSMS;



// const raw = JSON.stringify({
//     "senderId": "NIRAHO",
//     "is_Unicode": true,
//     "is_Flash": false,
//     "dataCoding": 0,
//     "message": "Dear Abhishek Patel, your OPD appointment with Dr. Rajesh is on 07/01/25. Call 9650002489 for queries. Niramya Hospital",
//     "mobileNumbers": "919336757677",
//     "templateId": "1707173623739498839",
//     "apiKey": "JeH65Put7EUqZT2rqlHU4rse7wY7N/aVm8HPGmJw7Y8=",
//     "clientId": "8462d55e-7810-4ccc-a521-f54b306c97cb"
//   });
  
//   const requestOptions = {
//     method: "POST",
//     headers: myHeaders,
//     body: raw,
//     redirect: "follow"
//   };
  
//   fetch("https://api.mylogin.co.in/api/v2/SendSMS", requestOptions)
//     .then((response) => response.text())
//     .then((result) => console.log(result))
//     .catch((error) => console.error(error));