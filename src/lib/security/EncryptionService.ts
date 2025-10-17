import crypto from 'crypto';

/**
 * HIPAA-Compliant Encryption Service
 * 
 * Provides AES-256-GCM encryption for sensitive healthcare data
 * with automatic key rotation and secure key management.
 * 
 * Compliant with:
 * - HIPAA Security Rule (45 CFR §164.312)
 * - NIST SP 800-52 Rev. 2
 * - AES-256-GCM encryption standard
 */

interface EncryptedData {
  encrypted: string; // Base64 encoded encrypted data
  iv: string; // Base64 encoded initialization vector
  authTag: string; // Base64 encoded authentication tag
  keyVersion: number; // Key version used for encryption
  timestamp: string; // ISO timestamp of encryption
}

interface EncryptionKey {
  key: Buffer;
  version: number;
  createdAt: Date;
  expiresAt: Date;
  status: 'active' | 'expired' | 'revoked';
}

export class EncryptionService {
  private static instance: EncryptionService;
  private currentKey: EncryptionKey | null = null;
  private keyHistory: Map<number, EncryptionKey> = new Map();
  private readonly ALGORITHM = 'aes-256-gcm';
  private readonly KEY_LENGTH = 32; // 256 bits
  private readonly IV_LENGTH = 16; // 128 bits
  private readonly AUTH_TAG_LENGTH = 16; // 128 bits
  private readonly KEY_ROTATION_DAYS = 90; // Rotate keys every 90 days

  private constructor() {
    this.initializeKeys();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): EncryptionService {
    if (!EncryptionService.instance) {
      EncryptionService.instance = new EncryptionService();
    }
    return EncryptionService.instance;
  }

  /**
   * Initialize encryption keys from environment or generate new ones
   */
  private initializeKeys(): void {
    try {
      // Load master key from environment (should be stored in secure vault in production)
      const masterKeyString = process.env.ENCRYPTION_MASTER_KEY;
      
      if (!masterKeyString) {
        console.warn('ENCRYPTION_MASTER_KEY not found. Generating temporary key (DO NOT USE IN PRODUCTION)');
        this.generateNewKey();
        return;
      }

      // Parse master key
      const masterKey = Buffer.from(masterKeyString, 'base64');
      
      if (masterKey.length !== this.KEY_LENGTH) {
        throw new Error('Invalid master key length');
      }

      // Create current key
      this.currentKey = {
        key: masterKey,
        version: 1,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + this.KEY_ROTATION_DAYS * 24 * 60 * 60 * 1000),
        status: 'active',
      };

      this.keyHistory.set(1, this.currentKey);

      console.log('Encryption service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize encryption keys:', error);
      throw new Error('Encryption service initialization failed');
    }
  }

  /**
   * Generate a new encryption key (for key rotation)
   */
  private generateNewKey(): EncryptionKey {
    const key = crypto.randomBytes(this.KEY_LENGTH);
    const version = this.keyHistory.size + 1;

    const newKey: EncryptionKey = {
      key,
      version,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + this.KEY_ROTATION_DAYS * 24 * 60 * 60 * 1000),
      status: 'active',
    };

    // Mark old key as expired
    if (this.currentKey) {
      this.currentKey.status = 'expired';
    }

    this.currentKey = newKey;
    this.keyHistory.set(version, newKey);

    console.log(`New encryption key generated (version ${version})`);
    return newKey;
  }

  /**
   * Rotate encryption key if needed
   */
  public rotateKeyIfNeeded(): boolean {
    if (!this.currentKey) {
      this.generateNewKey();
      return true;
    }

    const now = new Date();
    if (now >= this.currentKey.expiresAt) {
      this.generateNewKey();
      console.log('Encryption key rotated due to expiration');
      return true;
    }

    return false;
  }

  /**
   * Encrypt sensitive data using AES-256-GCM
   */
  public encrypt(plaintext: string): EncryptedData {
    if (!plaintext) {
      throw new Error('Cannot encrypt empty data');
    }

    // Ensure we have a valid key
    this.rotateKeyIfNeeded();

    if (!this.currentKey) {
      throw new Error('No encryption key available');
    }

    try {
      // Generate random IV
      const iv = crypto.randomBytes(this.IV_LENGTH);

      // Create cipher
      const cipher = crypto.createCipheriv(
        this.ALGORITHM,
        this.currentKey.key,
        iv,
        { authTagLength: this.AUTH_TAG_LENGTH }
      );

      // Encrypt data
      let encrypted = cipher.update(plaintext, 'utf8', 'base64');
      encrypted += cipher.final('base64');

      // Get authentication tag
      const authTag = cipher.getAuthTag();

      return {
        encrypted,
        iv: iv.toString('base64'),
        authTag: authTag.toString('base64'),
        keyVersion: this.currentKey.version,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Failed to encrypt data');
    }
  }

  /**
   * Decrypt data using AES-256-GCM
   */
  public decrypt(encryptedData: EncryptedData): string {
    if (!encryptedData || !encryptedData.encrypted) {
      throw new Error('Invalid encrypted data');
    }

    try {
      // Get the key version used for encryption
      const key = this.keyHistory.get(encryptedData.keyVersion);
      
      if (!key) {
        throw new Error(`Encryption key version ${encryptedData.keyVersion} not found`);
      }

      // Parse IV and auth tag
      const iv = Buffer.from(encryptedData.iv, 'base64');
      const authTag = Buffer.from(encryptedData.authTag, 'base64');

      // Create decipher
      const decipher = crypto.createDecipheriv(
        this.ALGORITHM,
        key.key,
        iv,
        { authTagLength: this.AUTH_TAG_LENGTH }
      );

      // Set auth tag
      decipher.setAuthTag(authTag);

      // Decrypt data
      let decrypted = decipher.update(encryptedData.encrypted, 'base64', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Failed to decrypt data');
    }
  }

  /**
   * Get current key version
   */
  public getCurrentKeyVersion(): number {
    return this.currentKey?.version || 0;
  }

  /**
   * Get key rotation status
   */
  public getKeyRotationStatus(): {
    currentVersion: number;
    expiresAt: string;
    daysUntilRotation: number;
    totalKeys: number;
  } {
    if (!this.currentKey) {
      return {
        currentVersion: 0,
        expiresAt: 'N/A',
        daysUntilRotation: 0,
        totalKeys: 0,
      };
    }

    const now = new Date();
    const daysUntilRotation = Math.ceil(
      (this.currentKey.expiresAt.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)
    );

    return {
      currentVersion: this.currentKey.version,
      expiresAt: this.currentKey.expiresAt.toISOString(),
      daysUntilRotation: Math.max(0, daysUntilRotation),
      totalKeys: this.keyHistory.size,
    };
  }

  /**
   * Generate a new master key (use this once during initial setup)
   */
  public static generateMasterKey(): string {
    const key = crypto.randomBytes(32); // 256 bits
    return key.toString('base64');
  }

  /**
   * Hash sensitive data for indexing/searching
   * (for data that needs to be searchable but not readable)
   */
  public hash(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Verify data integrity using HMAC
   */
  public createHMAC(data: string): string {
    if (!this.currentKey) {
      throw new Error('No encryption key available');
    }
    return crypto.createHmac('sha256', this.currentKey.key).update(data).digest('hex');
  }

  /**
   * Verify HMAC
   */
  public verifyHMAC(data: string, hmac: string): boolean {
    const computed = this.createHMAC(data);
    return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(hmac));
  }
}

// Export singleton instance
export default EncryptionService.getInstance();
