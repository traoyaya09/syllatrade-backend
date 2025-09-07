// server/utils/phoneUtils.js
import { parsePhoneNumberFromString, AsYouType } from 'libphonenumber-js';

// Normalize phone number to E.164 format (e.g. +12345678900)
export const normalizePhoneNumber = (phone, defaultCountry = 'US') => {
  try {
    const phoneNumber = parsePhoneNumberFromString(phone, defaultCountry);
    if (phoneNumber && phoneNumber.isValid()) {
      return phoneNumber.number; // returns E.164 formatted number
    }
    return null;
  } catch (error) {
    return null;
  }
};

// Validate phone number (returns true/false)
export const isValidPhoneNumber = (phone, defaultCountry = 'US') => {
  try {
    const phoneNumber = parsePhoneNumberFromString(phone, defaultCountry);
    return phoneNumber ? phoneNumber.isValid() : false;
  } catch (error) {
    return false;
  }
};

// Format phone number for display (national format)
export const formatPhoneNumberNational = (phone, defaultCountry = 'US') => {
  try {
    const phoneNumber = parsePhoneNumberFromString(phone, defaultCountry);
    if (phoneNumber && phoneNumber.isValid()) {
      return phoneNumber.formatNational();
    }
    return phone;
  } catch (error) {
    return phone;
  }
};

// Format phone number as you type (useful for front-end input)
export const formatPhoneNumberAsYouType = (phone, defaultCountry = 'US') => {
  try {
    const formatter = new AsYouType(defaultCountry);
    return formatter.input(phone);
  } catch {
    return phone;
  }
};
