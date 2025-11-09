import QRCode from 'qrcode';

export const generateAccessCode = (): string => {
  // Generate a 6-digit numeric code
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const generateQRCode = async (data: string): Promise<string> => {
  try {
    // Generate QR code as data URL
    return await QRCode.toDataURL(data);
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR code');
  }
};
