import { Mastra } from '@mastra/core/mastra'
import { PinoLogger } from '@mastra/loggers'
import { LibSQLStore } from '@mastra/libsql'
import { DuckDBStore } from '@mastra/duckdb'
import { MastraCompositeStore } from '@mastra/core/storage'
import {
  Observability,
  MastraStorageExporter,
  MastraPlatformExporter,
  SensitiveDataFilter,
} from '@mastra/observability'
import { weatherWorkflow } from './workflows/weather-workflow'
import { weatherAgent } from './agents/weather-agent'
import { productAgent } from './agents/product-agent'
import { orderAgent } from './agents/order-agent'
import { transactionAgent } from './agents/transaction-agent'
import { cartAgent } from './agents/cart-agent'
import { customerAgent } from './agents/customer-agent'
import { couponAgent } from './agents/coupon-agent'
import { reviewAgent } from './agents/review-agent'
import { wishlistAgent } from './agents/wishlist-agent'
import { returnAgent } from './agents/return-agent'
import { notificationAgent } from './agents/notification-agent'
import { mediaAgent } from './agents/media-agent'
import { crmSupervisorAgent } from './agents/crm-supervisor-agent'
import { customerSupervisorAgent } from './agents/customer-supervisor-agent'
import { adminSupervisorAgent } from './agents/admin-supervisor-agent'

export const mastra = new Mastra({
  workflows: { weatherWorkflow },
  agents: {
    // weatherAgent,
    //  productAgent,
    //   orderAgent,
    //    transactionAgent,
    //    cartAgent,
    //     customerAgent,
    //     couponAgent,
    //     reviewAgent,
    //     wishlistAgent,
    // returnAgent,
    // notificationAgent,
    // mediaAgent,
    //  crmSupervisorAgent,
    customerSupervisorAgent,
    //  adminSupervisorAgent
  },
  storage: new MastraCompositeStore({
    id: 'composite-storage',
    default: new LibSQLStore({
      id: 'mastra-storage',
      // Uses a hosted database when deployed (mastra env db create --kind turso),
      // and a local file during development.
      url: process.env.TURSO_DATABASE_URL ?? 'file:./mastra.db',
      authToken: process.env.TURSO_AUTH_TOKEN,
    }),
    domains: {
      observability: await new DuckDBStore().getStore('observability'),
    },
  }),
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info',
  }),
  observability: new Observability({
    configs: {
      default: {
        serviceName: 'mastra',
        exporters: [
          new MastraStorageExporter(), // Persists observability events to Mastra Storage
          new MastraPlatformExporter(), // Sends observability events to Mastra Platform (if MASTRA_PLATFORM_ACCESS_TOKEN is set)
        ],
        spanOutputProcessors: [
          new SensitiveDataFilter(), // Redacts sensitive data like passwords, tokens, keys
        ],
      },
    },
  }),
})
