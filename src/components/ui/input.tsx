'use client';

import { InputHTMLAttributes, forwardRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, AlertCircle, CheckCircle2, LucideIcon } from 'lucide-react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: string;
  helperText?: string;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      label,
      error,
      success,
      helperText,
      icon: Icon,
      iconPosition = 'left',
      fullWidth = false,
      disabled,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const isPassword = type === 'password';
    const inputType = isPassword && showPassword ? 'text' : type;

    const hasError = !!error;
    const hasSuccess = !!success && !hasError;

    return (
      <div className={cn('space-y-2', fullWidth && 'w-full')}>
        {/* Label */}
        {label && (
          <label
            htmlFor={props.id}
            className={cn(
              'block text-sm font-semibold transition-colors',
              hasError ? 'text-red-600' : 'text-gray-700',
              disabled && 'opacity-50'
            )}
          >
            {label}
            {props.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}

        {/* Input Container */}
        <div className="relative">
          {/* Left Icon */}
          {Icon && iconPosition === 'left' && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Icon
                className={cn(
                  'w-5 h-5 transition-colors',
                  hasError
                    ? 'text-red-500'
                    : isFocused
                    ? 'text-blue-600'
                    : 'text-gray-900'
                )}
              />
            </div>
          )}

          {/* Input */}
          <input
            ref={ref}
            type={inputType}
            disabled={disabled}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className={cn(
              'w-full px-4 py-2.5 text-base border-2 rounded-lg transition-all duration-200',
              'placeholder:text-gray-900',
              'focus:outline-none focus:ring-4',
              // Default state
              !hasError && !hasSuccess && [
                'border-gray-300',
                'focus:border-blue-500 focus:ring-blue-100',
              ],
              // Error state
              hasError && [
                'border-red-500',
                'focus:border-red-500 focus:ring-red-100',
                'bg-red-50/50',
              ],
              // Success state
              hasSuccess && [
                'border-green-500',
                'focus:border-green-500 focus:ring-green-100',
                'bg-green-50/50',
              ],
              // Disabled state
              disabled && 'bg-gray-100 cursor-not-allowed opacity-60',
              // With left icon
              Icon && iconPosition === 'left' && 'pl-11',
              // With right icon/action
              (isPassword || (Icon && iconPosition === 'right')) && 'pr-11',
              className
            )}
            {...props}
          />

          {/* Right Icon / Password Toggle / Status Icon */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {/* Status Icons */}
            {hasError && (
              <AlertCircle className="w-5 h-5 text-red-500" />
            )}
            {hasSuccess && (
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            )}

            {/* Right Icon (if not password) */}
            {Icon && iconPosition === 'right' && !isPassword && (
              <Icon
                className={cn(
                  'w-5 h-5 transition-colors',
                  hasError
                    ? 'text-red-500'
                    : isFocused
                    ? 'text-blue-600'
                    : 'text-gray-900'
                )}
              />
            )}

            {/* Password Toggle */}
            {isPassword && !disabled && (
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-900 hover:text-gray-700 transition-colors p-1 rounded hover:bg-gray-100"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Helper Text / Error / Success Message */}
        {(helperText || error || success) && (
          <p
            className={cn(
              'text-sm flex items-center gap-1.5',
              hasError && 'text-red-600',
              hasSuccess && 'text-green-600',
              !hasError && !hasSuccess && 'text-gray-600'
            )}
          >
            {error || success || helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };

// Textarea variant
export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  success?: string;
  helperText?: string;
  fullWidth?: boolean;
  characterCount?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      label,
      error,
      success,
      helperText,
      fullWidth = false,
      characterCount = false,
      disabled,
      maxLength,
      value,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const hasError = !!error;
    const hasSuccess = !!success && !hasError;

    const currentLength =
      typeof value === 'string' ? value.length : props.defaultValue?.toString().length || 0;

    return (
      <div className={cn('space-y-2', fullWidth && 'w-full')}>
        {/* Label */}
        {label && (
          <label
            htmlFor={props.id}
            className={cn(
              'block text-sm font-semibold transition-colors',
              hasError ? 'text-red-600' : 'text-gray-700',
              disabled && 'opacity-50'
            )}
          >
            {label}
            {props.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}

        {/* Textarea */}
        <div className="relative">
          <textarea
            ref={ref}
            disabled={disabled}
            maxLength={maxLength}
            value={value}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className={cn(
              'w-full px-4 py-3 text-base border-2 rounded-lg transition-all duration-200 resize-none',
              'placeholder:text-gray-900',
              'focus:outline-none focus:ring-4',
              // Default state
              !hasError && !hasSuccess && [
                'border-gray-300',
                'focus:border-blue-500 focus:ring-blue-100',
              ],
              // Error state
              hasError && [
                'border-red-500',
                'focus:border-red-500 focus:ring-red-100',
                'bg-red-50/50',
              ],
              // Success state
              hasSuccess && [
                'border-green-500',
                'focus:border-green-500 focus:ring-green-100',
                'bg-green-50/50',
              ],
              // Disabled state
              disabled && 'bg-gray-100 cursor-not-allowed opacity-60',
              className
            )}
            {...props}
          />

          {/* Character Count */}
          {characterCount && maxLength && (
            <div className="absolute bottom-2 right-2 text-xs text-gray-900 bg-white/80 px-2 py-1 rounded">
              {currentLength} / {maxLength}
            </div>
          )}
        </div>

        {/* Helper Text / Error / Success Message */}
        {(helperText || error || success) && (
          <p
            className={cn(
              'text-sm',
              hasError && 'text-red-600',
              hasSuccess && 'text-green-600',
              !hasError && !hasSuccess && 'text-gray-600'
            )}
          >
            {error || success || helperText}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
