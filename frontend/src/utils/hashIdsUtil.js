import Hashids from 'hashids';
import apiConfig from '../services/apiConfig';

const alphabet = 'abcdefghijklmnopqrstuvwxyz';
const minLenght = 0;
const hashidsInstance = new Hashids(
  apiConfig.KeySalt,
  minLenght,
  alphabet
);

const encode = (vals) => hashidsInstance.encode(vals);
// export const decode = (encodedVal) => hashidsInstance.decode(encodedVal);

export const getRandomShtK = () => {
  const numString = `${new Date().getTime() * 10000 + 621355968000000000}`;
  const numArr = [];
  for (let index = 0; index < numString.length; index++) {
    numArr.push(+numString.charAt(index));
  }

  return encode(numArr);
};
