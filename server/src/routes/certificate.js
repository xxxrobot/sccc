const express = require('express');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const Certificate = require('../models/Certificate');
const { generateQRCode } = require('../services/qrcode');
const { generateCertificateImage } = require('../services/image');
const { generateLabelImage } = require('../services/label');
const ossService = require('../services/oss');
const { dirs } = require('../paths');

const router = express.Router();

/**
 * POST /api/certificate/create
 * Create a new certificate and generate its QR code + image.
 * Body: { productName, productCategory, productQty, unit, origin,
 *         promiseBasis, issuerId, issuerName, issuerPhone }
 */
router.post('/create', async (req, res) => {
  try {
    const {
      productName, productCategory, productQty, unit, origin,
      promiseBasis, issuerId, issuerName, issuerPhone,
    } = req.body;

    // Validate required fields
    if (!productName || !productQty || !unit || !origin || !issuerName) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: productName, productQty, unit, origin, issuerName',
      });
    }

    // Generate certificate number: YYYYMMDD-XXXXXXXXX
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomPart = uuidv4().replace(/-/g, '').slice(0, 9).toUpperCase();
    const certNo = `${datePart}-${randomPart}`;

    // Build promise content text
    const promiseContent = JSON.stringify([
      '未使用禁用农药、兽药及其他化合物',
      '使用的常规农药、兽药残留不超标',
    ]);

    const issueTime = new Date();
    const validUntil = new Date(issueTime);
    validUntil.setFullYear(validUntil.getFullYear() + 1);

    // Create certificate record
    const certificate = await Certificate.create({
      certNo,
      productName,
      productCategory: productCategory || '99',
      productQty,
      unit,
      origin,
      promiseContent,
      promiseBasis: promiseBasis || 1,
      issuerId: issuerId || 0,
      issuerName,
      issuerPhone: issuerPhone || '',
      issueTime,
      validUntil,
      status: 1,
    });

    // === Pass 1: Generate initial QR code and certificate image ===
    const certData = certificate.toJSON();
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    await generateQRCode(certNo, baseUrl);
    await generateCertificateImage(certData, baseUrl);

    // Set local URLs as defaults
    certData.imageUrl = `/images/${certNo}.png`;
    certData.qrCodeUrl = `/qrcodes/${certNo}.png`;

    const qrLocalPath = path.join(dirs.qrcodes, `${certNo}.png`);
    const imgLocalPath = path.join(dirs.images, `${certNo}.png`);

    // Upload image to OSS first to get the OSS URL for the QR code
    const imgResult = await ossService.uploadFile(imgLocalPath, `images/${certNo}.png`);
    const ossImageUrl = imgResult ? imgResult.url : null;

    // === Pass 2: Regenerate QR + certificate image encoding the OSS image URL ===
    if (ossImageUrl) {
      // Regenerate QR code that points directly to the OSS image
      await generateQRCode(certNo, baseUrl, ossImageUrl);
      // Regenerate certificate image with the new QR code
      await generateCertificateImage(certData, baseUrl, ossImageUrl);
      // Upload the updated files to OSS (overwrite)
      const [qrUploadResult] = await Promise.all([
        ossService.uploadFile(qrLocalPath, `qrcodes/${certNo}.png`),
        ossService.uploadFile(imgLocalPath, `images/${certNo}.png`),
      ]);
      certData.imageUrl = ossImageUrl;
      certData.qrCodeUrl = qrUploadResult ? qrUploadResult.url : certData.qrCodeUrl;
    }

    await Certificate.update(
      { imageUrl: certData.imageUrl, qrCodeUrl: certData.qrCodeUrl },
      { where: { id: certificate.id } }
    );

    res.status(201).json({
      success: true,
      message: 'Certificate created successfully',
      data: {
        ...certData,
        imageUrl: certData.imageUrl,
        qrCodeUrl: certData.qrCodeUrl,
      },
    });
  } catch (error) {
    console.error('Failed to create certificate:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create certificate',
      error: error.message,
    });
  }
});

/**
 * GET /api/certificate/list
 * List all certificates, with optional pagination.
 * Query: page, pageSize
 */
router.get('/list', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 20;
    const offset = (page - 1) * pageSize;

    const { count, rows } = await Certificate.findAndCountAll({
      order: [['createdAt', 'DESC']],
      offset,
      limit: pageSize,
    });

    res.json({
      success: true,
      data: {
        total: count,
        page,
        pageSize,
        list: rows,
      },
    });
  } catch (error) {
    console.error('Failed to list certificates:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to list certificates',
      error: error.message,
    });
  }
});

/**
 * GET /api/certificate/detail/:id
 * Get certificate detail by ID.
 */
router.get('/detail/:id', async (req, res) => {
  try {
    const certificate = await Certificate.findByPk(req.params.id);
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
      });
    }
    res.json({
      success: true,
      data: certificate,
    });
  } catch (error) {
    console.error('Failed to get certificate:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get certificate',
      error: error.message,
    });
  }
});

/**
 * GET /api/certificate/query
 * Query certificate by certNo.
 * Query: certNo
 */
router.get('/query', async (req, res) => {
  try {
    const { certNo } = req.query;
    if (!certNo) {
      return res.status(400).json({
        success: false,
        message: 'certNo query parameter is required',
      });
    }
    const certificate = await Certificate.findOne({ where: { certNo } });
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
      });
    }
    res.json({
      success: true,
      data: certificate,
    });
  } catch (error) {
    console.error('Failed to query certificate:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to query certificate',
      error: error.message,
    });
  }
});

/**
 * PUT /api/certificate/void/:id
 * Void a certificate by ID.
 */
router.put('/void/:id', async (req, res) => {
  try {
    const certificate = await Certificate.findByPk(req.params.id);
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
      });
    }
    certificate.status = 0;
    await certificate.save();
    res.json({
      success: true,
      message: 'Certificate voided successfully',
    });
  } catch (error) {
    console.error('Failed to void certificate:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to void certificate',
      error: error.message,
    });
  }
});

/**
 * GET /api/certificate/verify
 * Verify a certificate by certNo.
 * Query: certNo
 */
router.get('/verify', async (req, res) => {
  try {
    const { certNo } = req.query;
    if (!certNo) {
      return res.status(400).json({
        success: false,
        message: 'certNo query parameter is required',
      });
    }
    const certificate = await Certificate.findOne({ where: { certNo } });
    if (!certificate) {
      return res.json({
        success: true,
        data: { valid: false, message: 'Certificate not found' },
      });
    }

    const now = new Date();
    const isValid = certificate.status === 1 && (!certificate.validUntil || new Date(certificate.validUntil) > now);

    res.json({
      success: true,
      data: {
        valid: isValid,
        status: certificate.status,
        issuerName: certificate.issuerName,
        productName: certificate.productName,
        issueTime: certificate.issueTime,
        validUntil: certificate.validUntil,
        message: isValid ? 'Certificate is valid' : 'Certificate is invalid or expired',
      },
    });
  } catch (error) {
    console.error('Failed to verify certificate:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify certificate',
      error: error.message,
    });
  }
});

/**
 * GET /api/certificate/oss/status
 * Check OSS configuration status and connection.
 */
router.get('/oss/status', async (req, res) => {
  const enabled = ossService.isOssEnabled();
  res.json({
    success: true,
    data: {
      enabled,
      region: enabled ? (process.env.OSS_REGION || 'configured') : null,
      bucket: enabled ? (process.env.OSS_BUCKET || 'configured') : null,
      description: enabled
        ? 'OSS is configured and ready'
        : 'OSS not configured — local storage is used as fallback. Update server/.env to enable.',
    },
  });
});

/**
 * GET /api/certificate/oss/files
 * List files stored in OSS under images/ or qrcodes/ prefix.
 * Query: prefix (images/ or qrcodes/), defaults to images/
 */
router.get('/oss/files', async (req, res) => {
  try {
    const prefix = req.query.prefix || 'images/';
    const files = await ossService.listFiles(prefix);
    res.json({
      success: true,
      data: { prefix, count: files.length, files },
    });
  } catch (error) {
    console.error('Failed to list OSS files:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to list OSS files',
      error: error.message,
    });
  }
});

/**
 * GET /api/certificate/label/:id
 * Generate and return a printable label PNG for a certificate.
 * The label includes: title, QR code, product name, and issue date.
 */
router.get('/label/:id', async (req, res) => {
  try {
    const certificate = await Certificate.findByPk(req.params.id);
    if (!certificate) {
      return res.status(404).json({
        success: false,
        message: 'Certificate not found',
      });
    }

    const certData = certificate.toJSON();
    const labelPath = path.join(dirs.labels, `${certData.certNo}.png`);

    // Generate label if not already cached
    if (!fs.existsSync(labelPath)) {
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      await generateLabelImage(certData, baseUrl, certData.imageUrl || '');
    }

    res.sendFile(labelPath);
  } catch (error) {
    console.error('Failed to generate label:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate label',
      error: error.message,
    });
  }
});

module.exports = router;
