import { describe, it, expect } from 'vitest';
import {
    ErrorCodeSchema,
    ErrorResponseSchema,
    type ErrorCode,
    type ErrorResponse,
} from '../error-response.schema';

describe('ErrorCodeSchema', () => {
    it('should accept INVALID_EOA', () => {
        const result = ErrorCodeSchema.safeParse('INVALID_EOA');
        expect(result.success).toBe(true);
    });

    it('should accept API_UNAVAILABLE', () => {
        const result = ErrorCodeSchema.safeParse('API_UNAVAILABLE');
        expect(result.success).toBe(true);
    });

    it('should accept RATE_LIMITED', () => {
        const result = ErrorCodeSchema.safeParse('RATE_LIMITED');
        expect(result.success).toBe(true);
    });

    it('should accept UPSTREAM_TIMEOUT', () => {
        const result = ErrorCodeSchema.safeParse('UPSTREAM_TIMEOUT');
        expect(result.success).toBe(true);
    });

    it('should reject unknown error codes', () => {
        const result = ErrorCodeSchema.safeParse('UNKNOWN_ERROR');
        expect(result.success).toBe(false);
    });
});

describe('ErrorResponseSchema', () => {
    const validErrorResponse: ErrorResponse = {
        error: 'Invalid Ethereum address format',
        code: 'INVALID_EOA',
        requestId: '550e8400-e29b-41d4-a716-446655440000',
    };

    describe('valid error responses', () => {
        it('should validate complete error response with requestId', () => {
            const result = ErrorResponseSchema.safeParse(validErrorResponse);
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data).toEqual(validErrorResponse);
            }
        });

        it('should validate error response without requestId', () => {
            const errorWithoutRequestId = {
                error: 'Service temporarily unavailable',
                code: 'API_UNAVAILABLE',
            };
            const result = ErrorResponseSchema.safeParse(errorWithoutRequestId);
            expect(result.success).toBe(true);
        });

        it('should validate all error codes', () => {
            const errorCodes: ErrorCode[] = [
                'INVALID_EOA',
                'API_UNAVAILABLE',
                'RATE_LIMITED',
                'UPSTREAM_TIMEOUT',
            ];

            errorCodes.forEach((code) => {
                const response = { error: `Error: ${code}`, code };
                const result = ErrorResponseSchema.safeParse(response);
                expect(result.success).toBe(true);
            });
        });
    });

    describe('invalid error responses', () => {
        it('should reject missing error message', () => {
            const noError = { code: 'INVALID_EOA' };
            const result = ErrorResponseSchema.safeParse(noError);
            expect(result.success).toBe(false);
        });

        it('should reject missing code', () => {
            const noCode = { error: 'Some error' };
            const result = ErrorResponseSchema.safeParse(noCode);
            expect(result.success).toBe(false);
        });

        it('should reject invalid error code', () => {
            const invalidCode = {
                error: 'Some error',
                code: 'NOT_A_VALID_CODE',
            };
            const result = ErrorResponseSchema.safeParse(invalidCode);
            expect(result.success).toBe(false);
        });

        it('should reject invalid requestId format (not UUID)', () => {
            const invalidRequestId = {
                error: 'Some error',
                code: 'INVALID_EOA',
                requestId: 'not-a-uuid',
            };
            const result = ErrorResponseSchema.safeParse(invalidRequestId);
            expect(result.success).toBe(false);
        });
    });
});
