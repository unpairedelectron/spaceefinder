import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database.types'
import crypto from 'crypto'

interface UserProfile {
  display_name: string
  email?: string
  phone_number?: string
  [key: string]: any
}

interface UserPreferences {
  communication_preferences?: Record<string, boolean>
  search_preferences?: Record<string, any>
  privacy_settings?: Record<string, any>
}

interface SignupData {
  email: string
  password: string
  profile: UserProfile
  preferences?: UserPreferences
  referral?: string
}

interface PasswordStrength {
  score: number
  feedback: string[]
  isStrong: boolean
}

export class AdvancedAuth {
  private supabase
  
  constructor() {
    this.supabase = createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key',
      {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
          flowType: 'pkce'
        }
      }
    )
  }

  /**
   * Advanced signup with multiple verification steps
   */
  async advancedSignup(userData: SignupData) {
    // Step 1: Password strength validation
    const passwordStrength = this.validatePassword(userData.password)
    if (passwordStrength.score < 3) {
      throw new Error(`Password too weak: ${passwordStrength.feedback.join(', ')}`)
    }

    // Step 2: Create user account with Supabase Auth
    const { data: authData, error: authError } = await this.supabase.auth.signUp({
      email: userData.email,
      password: userData.password,
      options: {
        data: {
          user_type: 'standard',
          signup_complete: false,
          display_name: userData.profile.display_name,
          referral_code: userData.referral
        },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback`
      }
    })

    if (authError) {
      throw new Error(`Signup failed: ${authError.message}`)
    }

    // Step 3: Create user profile in database
    if (authData.user) {
      const { error: profileError } = await this.supabase
        .from('user_profiles')
        .insert({
          id: authData.user.id,
          display_name: userData.profile.display_name,
          communication_preferences: userData.preferences?.communication_preferences || {
            email_notifications: true,
            sms_notifications: false,
            newsletter: false,
            marketing_emails: false
          },
          search_preferences: userData.preferences?.search_preferences || {
            therapy_types: [],
            specialties: [],
            modalities: ['in_person', 'virtual'],
            price_range: { min: 0, max: 300 },
            insurance_providers: []
          },
          privacy_settings: userData.preferences?.privacy_settings || {
            profile_visibility: 'private',
            review_anonymity: false,
            data_sharing: false
          },
          verification_status: 'pending',
          trust_score: 50
        })

      if (profileError) {
        console.error('Profile creation error:', profileError)
        // Note: User auth account is created, but profile failed
        // This should be handled by a background job or retry mechanism
      }
    }

    return { 
      user: authData.user, 
      session: authData.session,
      needsEmailVerification: !authData.user?.email_confirmed_at 
    }
  }

  /**
   * Validate password strength
   */
  validatePassword(password: string): PasswordStrength {
    const feedback: string[] = []
    let score = 0

    // Length check
    if (password.length >= 12) {
      score += 2
    } else if (password.length >= 8) {
      score += 1
    } else {
      feedback.push('Password should be at least 8 characters long')
    }

    // Complexity checks
    if (/[a-z]/.test(password)) score += 1
    if (/[A-Z]/.test(password)) score += 1
    if (/[0-9]/.test(password)) score += 1
    if (/[^a-zA-Z0-9]/.test(password)) score += 1

    // Common patterns check
    const commonPatterns = ['password', '123456', 'qwerty', 'abc123']
    if (commonPatterns.some(pattern => password.toLowerCase().includes(pattern))) {
      score -= 2
      feedback.push('Avoid common password patterns')
    }

    // Generate feedback
    if (score < 3) {
      if (!/[a-z]/.test(password)) feedback.push('Add lowercase letters')
      if (!/[A-Z]/.test(password)) feedback.push('Add uppercase letters')
      if (!/[0-9]/.test(password)) feedback.push('Add numbers')
      if (!/[^a-zA-Z0-9]/.test(password)) feedback.push('Add special characters')
    }

    return {
      score: Math.max(0, Math.min(5, score)),
      feedback,
      isStrong: score >= 3
    }
  }

  /**
   * Sign in with email and password
   */
  async signIn(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      throw new Error(`Sign in failed: ${error.message}`)
    }

    // Update last active timestamp
    if (data.user) {
      await this.supabase
        .from('user_profiles')
        .update({ last_active: new Date().toISOString() })
        .eq('id', data.user.id)
    }

    return data
  }

  /**
   * Sign out
   */
  async signOut() {
    const { error } = await this.supabase.auth.signOut()
    if (error) {
      throw new Error(`Sign out failed: ${error.message}`)
    }
  }

  /**
   * Get current user
   */
  async getCurrentUser() {
    const { data: { user }, error } = await this.supabase.auth.getUser()
    if (error) {
      throw new Error(`Failed to get user: ${error.message}`)
    }
    return user
  }

  /**
   * Get current session
   */
  async getCurrentSession() {
    const { data: { session }, error } = await this.supabase.auth.getSession()
    if (error) {
      throw new Error(`Failed to get session: ${error.message}`)
    }
    return session
  }

  /**
   * Reset password
   */
  async resetPassword(email: string) {
    const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/reset-password`
    })

    if (error) {
      throw new Error(`Password reset failed: ${error.message}`)
    }
  }

  /**
   * Update password
   */
  async updatePassword(newPassword: string) {
    const passwordStrength = this.validatePassword(newPassword)
    if (!passwordStrength.isStrong) {
      throw new Error(`Password too weak: ${passwordStrength.feedback.join(', ')}`)
    }

    const { error } = await this.supabase.auth.updateUser({
      password: newPassword
    })

    if (error) {
      throw new Error(`Password update failed: ${error.message}`)
    }
  }

  /**
   * Setup biometric authentication (WebAuthn)
   * This is a client-side only feature
   */
  async setupBiometricAuth(userId: string) {
    if (typeof window === 'undefined') {
      throw new Error('Biometric auth can only be setup on client side')
    }

    if (!window.PublicKeyCredential) {
      throw new Error('Biometric authentication not supported on this device')
    }

    const challenge = crypto.randomBytes(32)
    
    const publicKeyCredentialCreationOptions: PublicKeyCredentialCreationOptions = {
      challenge: challenge,
      rp: {
        name: "Mental Health Platform",
        id: window.location.hostname,
      },
      user: {
        id: new TextEncoder().encode(userId),
        name: userId,
        displayName: userId,
      },
      pubKeyCredParams: [
        { alg: -7, type: "public-key" }, // ES256
        { alg: -257, type: "public-key" } // RS256
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        userVerification: "required",
        requireResidentKey: false
      },
      timeout: 60000,
      attestation: "direct"
    }

    try {
      const credential = await navigator.credentials.create({
        publicKey: publicKeyCredentialCreationOptions
      })

      // Store credential for future authentication
      return await this.storeBiometricCredential(userId, credential)
    } catch (error) {
      throw new Error(`Biometric setup failed: ${error}`)
    }
  }

  /**
   * Store biometric credential (implementation needed)
   */
  private async storeBiometricCredential(userId: string, credential: any) {
    // This would store the credential in your database
    // Implementation depends on your WebAuthn setup
    console.log('Biometric credential created for user:', userId)
    return { success: true, credentialId: credential?.id }
  }

  /**
   * Send verification email
   */
  async sendVerificationEmail() {
    const user = await this.getCurrentUser()
    if (!user) {
      throw new Error('No authenticated user found')
    }

    const { error } = await this.supabase.auth.resend({
      type: 'signup',
      email: user.email!
    })

    if (error) {
      throw new Error(`Failed to send verification email: ${error.message}`)
    }
  }

  /**
   * Verify email with OTP
   */
  async verifyEmail(email: string, token: string) {
    const { error } = await this.supabase.auth.verifyOtp({
      email,
      token,
      type: 'email'
    })

    if (error) {
      throw new Error(`Email verification failed: ${error.message}`)
    }
  }
}
