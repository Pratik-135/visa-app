import axios from 'axios';
import * as fs from 'fs';
import * as https from 'https';
import * as path from 'path';
import * as xml2js from 'xml2js';

import { GeneratePaymentUrlDto } from 'src/submission/dto';
import { convertXmlToJson } from '.';

const API_URL = process.env.API_URL;
const NABIL_PAYMENT_URL = process.env.NABIL_PAYMENT_URL;

const PROJECT_ROOT_PATH = path.resolve(__dirname, '../../../');
const CERT_FILE_PATH = path.join(PROJECT_ROOT_PATH, '/files/nepex_travels.crt');
const KEY_FILE_PATH = path.join(PROJECT_ROOT_PATH, '/files/nepex_travels.key');

const CERT_FILE = fs.readFileSync(CERT_FILE_PATH);
const KEY_FILE = fs.readFileSync(KEY_FILE_PATH);

const MERCHANT_ID = process.env.NABIL_MERCHANT_ID;
const APPROVE_URL = `${API_URL}/app/nabil-payment`;
const CANCEL_URL = `${API_URL}/app/nabil-payment`;
const DECLINE_URL = `${API_URL}/app/nabil-payment`;

const prepareXmlOrder = (dto: GeneratePaymentUrlDto) => {
  const orderAmount = dto.amount * 100;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<TKKPG>
    <Request>
        <Operation>CreateOrder</Operation>
        <Language>EN</Language>
        <Order>
            <OrderType>Purchase</OrderType>
            <Merchant>${MERCHANT_ID}</Merchant>
            <Amount>${orderAmount}</Amount>
            <Currency>524</Currency>
            <Description>${dto.description} REFERENCE_NUMBER=${dto.referenceNumber || ''} ORDER_ID=${dto.submissionId} USER_ID=${dto.currentUserId}</Description>
            <ApproveURL>${dto?.approveUrl || APPROVE_URL}</ApproveURL>
            <CancelURL>${dto?.cancelUrl || CANCEL_URL}</CancelURL>
            <DeclineURL>${dto?.declineUrl || DECLINE_URL}</DeclineURL>
            <Fee>0</Fee>
        </Order>
    </Request>
</TKKPG>`;
  return xml;
};

export const createNabilOrder = async (dto: GeneratePaymentUrlDto) => {
  try {
    const xml = prepareXmlOrder(dto);
    const headers = {
      'Content-Type': 'text/xml',
      'Content-Length': Buffer.byteLength(xml),
      Connection: 'close',
    };
    const response = await axios.post(NABIL_PAYMENT_URL, xml, {
      headers: headers,
      httpsAgent: new https.Agent({
        cert: CERT_FILE,
        key: KEY_FILE,
      }),
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      console.log('Response Error:', error.response.data);
      throw error.response.data;
    } else if (error.request) {
      console.log('Request Error:', error.request);
      throw error.request;
    } else {
      console.log('Error Message:', error.message);
      throw error.message;
    }
  }
};

const generateXmlRequest = (orderId: string, sessionId: string) => {
  const xmlObj = {
    TKKPG: {
      Request: {
        Operation: 'GetOrderStatus',
        Language: 'EN',
        Order: {
          Merchant: MERCHANT_ID,
          OrderID: orderId,
        },
        SessionID: sessionId,
      },
    },
  };

  const builder = new xml2js.Builder();
  const xml = builder.buildObject(xmlObj);
  return xml;
};

export const getNabilOrderStatus = async (
  decryptedOrderId: string,
  decryptedSessionId: string,
) => {
  try {
    const xmlRequest = generateXmlRequest(decryptedOrderId, decryptedSessionId);
    const response = await axios.post(NABIL_PAYMENT_URL, xmlRequest, {
      headers: {
        'Content-Type': 'application/xml',
      },
    });
    const jsonData = await convertXmlToJson(response.data);
    return jsonData.TKKPG.Response;
  } catch (error) {
    throw new Error(error);
  }
};
