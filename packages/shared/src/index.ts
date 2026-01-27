export const VERSION = '0.1.0';

// Address Schemas
export { EoaSchema, type Eoa } from './schemas/address.schema';

// Trade Schemas
export { TradeSchema, type Trade } from './schemas/trade.schema';

// Error Response Schemas
export {
    ErrorCodeSchema,
    ErrorResponseSchema,
    type ErrorCode,
    type ErrorResponse,
} from './schemas/error-response.schema';

// API Response Schemas
export {
    SelectionReasonSchema,
    DerivedAddressesSchema,
    TradesResponseSchema,
    type SelectionReason,
    type DerivedAddresses,
    type TradesResponse,
} from './schemas/api-response.schema';
