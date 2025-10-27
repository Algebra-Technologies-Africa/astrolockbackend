export interface Device {
  id: string;
  android_id: string;
  imei1?: string | null;
  imei2?: string | null;
  serial_number?: string | null;
  device_model?: string | null;
  manufacturer?: string | null;
  android_version?: string | null;
  sim_serial_1?: string | null;
  sim_serial_2?: string | null;
  phone_number_1?: string | null;
  phone_number_2?: string | null;
  sim_slots?: number | null;
  original_sim_serial?: string | null;
  original_imei?: string | null;
  company?: string | null;
  is_locked?: boolean | null;
  is_permanent_unlock?: boolean | null;
  is_blocked?: boolean | null;
  is_online?: boolean | null;
  balance?: number | null;
  total_debt?: number | null;
  days_remaining?: number | null;
  registered?: boolean | null;
  registered_at?: Date | null;
  registration_method?: string | null;
  device_token_hash?: string | null;
  token_salt?: string | null;
  token_expires?: Date | null;
  last_token_used_at?: Date | null;
  last_latitude?: number | null;
  last_longitude?: number | null;
  created_at?: Date | null;
  updated_at?: Date | null;
  last_seen?: Date | null;
}

export interface CreateDeviceInput extends Omit<Device, 'id' | 'created_at' | 'updated_at'> {}
export interface UpdateDeviceInput extends Partial<CreateDeviceInput> {}












// generator client {
//   provider = "prisma-client-js"
//   output   = "../src/generated/prisma"
// }

// datasource db {
//   provider = "postgresql"
//   url      = env("DATABASE_URL")
// }

// model app_settings {
//   id            String    @id @default(dbgenerated("uuid_generate_v4()")) @db.Uuid
//   setting_key   String    @unique @db.VarChar(100)
//   setting_value String?
//   description   String?
//   updated_at    DateTime? @default(now()) @db.Timestamp(6)
// }

// model device_locations {
//   id                String    @id @default(dbgenerated("uuid_generate_v4()")) @db.Uuid
//   device_id         String?   @db.Uuid
//   latitude          Decimal?  @db.Decimal(10, 6)
//   longitude         Decimal?  @db.Decimal(10, 6)
//   address           String?
//   location_accuracy Float?
//   ip_address        String?   @db.VarChar(45)
//   network_operator  String?   @db.VarChar(100)
//   network_type      String?   @db.VarChar(50)
//   created_at        DateTime? @default(now()) @db.Timestamp(6)
//   devices           devices?  @relation(fields: [device_id], references: [id], onDelete: Cascade, onUpdate: NoAction)

//   @@index([created_at], map: "idx_device_locations_created_at")
//   @@index([device_id], map: "idx_device_locations_device_id")
// }

// model device_status_updates {
//   id                   String    @id @default(dbgenerated("uuid_generate_v4()")) @db.Uuid
//   device_id            String?   @db.Uuid
//   battery_level        Int?
//   battery_status       String?   @db.VarChar(50)
//   is_online            Boolean?
//   mac_address          String?   @db.VarChar(100)
//   uptime               BigInt?
//   installed_apps_count Int?
//   user_accounts_count  Int?
//   sim_changed          Boolean?  @default(false)
//   imei_changed         Boolean?  @default(false)
//   created_at           DateTime? @default(now()) @db.Timestamp(6)
//   devices              devices?  @relation(fields: [device_id], references: [id], onDelete: Cascade, onUpdate: NoAction)
// }

// model devices {
//   id                    String                  @id @default(dbgenerated("uuid_generate_v4()")) @db.Uuid
//   android_id            String                  @unique @db.VarChar(255)
//   imei1                 String?                 @db.VarChar(255)
//   imei2                 String?                 @db.VarChar(255)
//   serial_number         String?                 @db.VarChar(255)
//   device_model          String?                 @db.VarChar(100)
//   manufacturer          String?                 @db.VarChar(100)
//   android_version       String?                 @db.VarChar(50)
//   sim_serial_1          String?                 @db.VarChar(255)
//   sim_serial_2          String?                 @db.VarChar(255)
//   phone_number_1        String?                 @db.VarChar(50)
//   phone_number_2        String?                 @db.VarChar(50)
//   sim_slots             Int?                    @default(1)
//   original_sim_serial   String?                 @db.VarChar(255)
//   original_imei         String?                 @db.VarChar(255)
//   company               String?                 @default("Algebra Technologies") @db.VarChar(100)
//   is_locked             Boolean?                @default(true)
//   is_permanent_unlock   Boolean?                @default(false)
//   is_blocked            Boolean?                @default(false)
//   is_online             Boolean?                @default(false)
//   balance               Decimal?                @db.Decimal(10, 2)
//   total_debt            Decimal?                @db.Decimal(10, 2)
//   days_remaining        Int?
//   registered            Boolean?                @default(false)
//   registered_at         DateTime?               @db.Timestamp(6)
//   registration_method   String?                 @db.VarChar(100)
//   device_token_hash     String?                 @db.VarChar(255)
//   token_salt            String?                 @db.VarChar(255)
//   token_expires         DateTime?               @db.Timestamp(6)
//   last_token_used_at    DateTime?               @db.Timestamp(6)
//   last_latitude         Decimal?                @db.Decimal(10, 6)
//   last_longitude        Decimal?                @db.Decimal(10, 6)
//   created_at            DateTime?               @default(now()) @db.Timestamp(6)
//   updated_at            DateTime?               @default(now()) @db.Timestamp(6)
//   last_seen             DateTime?               @default(now()) @db.Timestamp(6)
//   device_locations      device_locations[]
//   device_status_updates device_status_updates[]
//   tamper_attempts       tamper_attempts[]
//   unlock_codes          unlock_codes[]
// }

// /// This table contains check constraints and requires additional setup for migrations. Visit https://pris.ly/d/check-constraints for more info.
// model payment_methods {
//   id                                                   String     @id @default(dbgenerated("uuid_generate_v4()")) @db.Uuid
//   name                                                 String     @db.VarChar(50)
//   type                                                 String     @db.VarChar(20)
//   description                                          String?
//   is_active                                            Boolean?   @default(true)
//   created_at                                           DateTime?  @default(now()) @db.Timestamp(6)
//   payments_payments_method_idTopayment_methods         payments[] @relation("payments_method_idTopayment_methods")
//   payments_payments_payment_method_idTopayment_methods payments[] @relation("payments_payment_method_idTopayment_methods")
// }

// model payment_plans {
//   id             String     @id @default(dbgenerated("uuid_generate_v4()")) @db.Uuid
//   name           String     @db.VarChar(100)
//   days           Int
//   default_amount Decimal    @db.Decimal(10, 2)
//   currency       String?    @default("USD") @db.VarChar(3)
//   is_active      Boolean?   @default(true)
//   created_at     DateTime?  @default(now()) @db.Timestamp(6)
//   payments       payments[]
// }

// model payments {
//   id                                                          String           @id @default(dbgenerated("uuid_generate_v4()")) @db.Uuid
//   method_id                                                   String?          @db.Uuid
//   amount                                                      Decimal          @db.Decimal(10, 2)
//   android_id    String  @db.VarChar(255)
//   currency                                                    String?          @default("USD") @db.VarChar(3)
//   status                                                      String?          @default("pending") @db.VarChar(20)
//   transaction_id                                              String?          @unique @db.VarChar(255)
//   created_at                                                  DateTime?        @default(now()) @db.Timestamp(6)
//   updated_at                                                  DateTime?        @default(now()) @db.Timestamp(6)
//   mobile_number                                               String?          @db.VarChar(20)
//   reference_code                                              String?          @db.VarChar(100)
//   card_holder_name                                            String?          @db.VarChar(100)
//   card_number                                                 String?          @db.VarChar(20)
//   expiry_date                                                 String?          @db.VarChar(7)
//   cvv                                                         String?          @db.VarChar(4)
//   gateway_response                                            Json?
//   payment_plan_id                                             String?          @db.Uuid
//   payment_method_id                                           String?          @db.Uuid
//   payment_methods_payments_method_idTopayment_methods         payment_methods? @relation("payments_method_idTopayment_methods", fields: [method_id], references: [id], onUpdate: NoAction)
//   payment_methods_payments_payment_method_idTopayment_methods payment_methods? @relation("payments_payment_method_idTopayment_methods", fields: [payment_method_id], references: [id], onDelete: Restrict, onUpdate: NoAction)
//   payment_plans                                               payment_plans?   @relation(fields: [payment_plan_id], references: [id], onDelete: Restrict, onUpdate: NoAction)
// }

// model tamper_attempts {
//   id           String    @id @default(dbgenerated("uuid_generate_v4()")) @db.Uuid
//   device_id    String?   @db.Uuid
//   attempt_type String?   @db.VarChar(50)
//   description  String?
//   severity     String?   @default("medium") @db.VarChar(20)
//   created_at   DateTime? @default(now()) @db.Timestamp(6)
//   devices      devices?  @relation(fields: [device_id], references: [id], onDelete: Cascade, onUpdate: NoAction)
// }

// model unlock_codes {
//   id         String    @id @default(dbgenerated("uuid_generate_v4()")) @db.Uuid
//   device_id  String?   @db.Uuid
//   code       String    @db.VarChar(100)
//   code_type  String?   @default("temporary") @db.VarChar(20)
//   days_valid Int?
//   is_used    Boolean?  @default(false)
//   used_at    DateTime? @db.Timestamp(6)
//   expires_at DateTime? @db.Timestamp(6)
//   created_at DateTime? @default(now()) @db.Timestamp(6)
//   devices    devices?  @relation(fields: [device_id], references: [id], onDelete: Cascade, onUpdate: NoAction)
// }
