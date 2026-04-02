export enum ITEM_MASTER_TAGS {
    ITEM_MASTER_LIST = "item-master-list",
    ITEM_MASTER_VIEW = "item",
    STOCK_LEVEL_LIST = "stock-level-list-",
    ITEM_PRICE_LIST = "item-prices",
    TAX_INFO = "item-tax-info",
    WAREHOUSES_FOR_RE_ORDER = "warehouses-list-for-re-order-levels",
    ITEM_REORDER_LEVELS_LIST = "item-re-order-levels-list",
    GET_TAX_TEMPLATE_LIST_DD = "item-tax-template-list-dd",
    GET_ITEM_TAX_LIST = "item-tax-list",
    WAREHOUSES_LIST_FOR_STOCK_MOVEMENT = "warehouse-list-for-stock-movement"
}

export enum PUMPER_TAGS {
    PUMPER_LIST = "pumper-list",
    VIEW = "pumper-view-",
    PUMPER = 'pumper',
    SALES_INVOICE_LIST = 'pumper-sales-invoice-view',
    PUMPER_OVERPAYMENT_LIST = 'pumper-overpayment-list'
}

export enum PUMP_TAG {
    PUMP_LIST = "pump-list",
    WHEREHOUSE_DD = 'pump-warehouse-dd',
    PUMP = 'pump',
    ITEM = 'pump-item-',
}

export enum PUMP_OUTSTANDING_TAG {
    PUMP_OUTSTANDING_LIST = "pumper-outstanding",
}

export enum WAREHOUSE_TAG {
    VIEW = "warehouse-view-",
    WAREHOUSE_LIST = "warehouse-list",
    WAREHOUSE = "warehouse",
    AVAILABLE_STOCK_LIST = "available-stock-list-"
}

export enum EMPLOYEE_TAGS {
    GENERAL = "employee",
    LIST = "employee-list",
    VIEW = "employee-view-",
    DESIGNATION_LIST = "designation-list",
    SALARY_SLIPS = "employee-salary-slips"
}

export enum EMPLOYEE_ADVANCE_TAGS {
    LIST = "employee-advance-list",
    VIEW = "employee-advance-view",
    PAYMENTS = "employee-advance-payments-",
}

export enum SHIFT_TAG {
    SHIFT_LIST = "shift-list",
    SHIFT = 'shift',
    GET_CURRENT_SHIFT = 'get-current-shift',
    GET_INTERIM_PAYMENTS = 'get-interim-payments',
    GET_ASSIGNED_PUMPER_LIST = 'get-assigned-pumper-list',
    CREDIT_INVOICE_LIST = "get-credit-invoice-list",
    CASH_INVOICE_LIST = "get-cash-invoice-list",
    CARDS_INVOICE_LIST = "get-cards-invoice-list",
    NUMBER_CARD_VALUES = "number-card-values",
    GET_PUMPERS_FOR_SHIFT = "get-pumpers-for-shift",
    GET_PUMPS_FOR_SHIFT = "get-pumps-for-shift",
    GET_PUMP_SUMMARY = "shift-get-pumps-summary",
    GET_PUMP_WISE_SALES_INVOICES = "shift-get-pump-wise-sales-invoices",
    GET_PUMP_WISE_TUPLE_CARD_VALUES = "shift-get-pump-wise-tuple-values",
    REPORT_GET_SHIFT_SALES_BY_GROUPS = 'report-get-shift-sales-by-groups',
    SHIFT_SALES_DETAILS_REPORT = 'shift-sales-details-report',
    SHIFT_RELATED_PAYMENT_LIST = 'shift-related-payments-list',
    GET_IN_READING_FOR_THE_PUMP = 'in-reading-for-the-pump',
}

export enum PRICE_LIST_TAGS {
    PRICE_LIST = "price-list",
    PRICE_LIST_DETAILS = "price-list-details"
}

export enum ITEM_GROUP_TAGS {
    ITEM_GROUP = "item-group",
    ITEM_GROUP_DETAILS = "item-group-details"
}

export enum STOCK_ENTRY_TAGS {
    STOCK_ENTRY_LIST = "stock-entry-list",
    STOCK_ENTRY_DETAILS = "stock-entry-details"
}

export enum SALES_ORDER_TAGS {
    SALES_ORDER_LIST = "sales-order-list",
    STOCK_ENTRY_DETAILS = "stock-entry-details",
    SALES_INVOICE_LIST = "sales-invoice-list-",
    SALES_ORDER_VIEW = "sales-order-view-",
    ITEMS_DD = "sales-order-view-items-dd"
}

export enum SUPPLIER_TAGS {
    SUPPLIER_LIST = "supplier-list",
    VIEW = "supplier-view-",
    PURCHASE_RECEIPT_LIST = "purchase-receipt-",
    VIEW_CONTACT = "view-supplier-contact",
    GET_SUPPLIER_PURCHASE_INVOICE_LIST = "get-supplier-purchase-invoice-list",
    GET_SUPPLIER_PAYMENT_LIST = "get-supplier-payment-list",
    GET_SUPPLIER_OVERPAID_PAYMENT_LIST = "get-supplier-overpaid-payment-list",
    GET_SUPPLIER_STAT_CARDS = "get-supplier-stat-cards"
}

export enum SALES_INVOICE_TAG {
    CUSTOMER_DD = "sales-invoice-customer-dd",
    SHIFT_DD = "sales-invoice-shift-dd",
    ITEMS_DD = "sales-invoice-items-dd",
    SERVICE_ITEM_DD = "sales-invoice-service-items-dd",
    LIST = "sales-invoice-list",
    GET_ITEM_PRICE = "get-item-price",
    CUSTOMER = "new-sales-invoice-customer",
    VEHICLE = "new-sales-invoice-vehicle",
    GET_CREDIT_APPROVAL = "get-credit-approval",
    GET_PAYMENT_TERMS = "get-payment_terms"
}

export enum SALES_INVOICE_RETURN_TAG {
    CUSTOMER_DD = "sales-invoice-return-customer-dd",
    SHIFT_DD = "sales-invoice-return-shift-dd",
    ITEMS_DD = "sales-invoice-return--items-dd",
    SERVICE_ITEM_DD = "sales-invoice-service-return-items-dd",
    LIST = "sales-invoice-return-list",
    GET_ITEM_PRICE = "sales-invoice-return-get-item-price",
    VIEW = "sales-invoice-return-view"
}

export enum SERVICE_INVOICE_TAGS {
    LIST = "service-invoice-list",
    VIEW = "service-invoice-view",
    GET_SERVICE_COST_COMPONENTS = "get-service-cost-components",
    SERVICE_ITEM_LIST_DD = "get-service-item-list-dd"
}

export enum COMMON_TAG {
    FMS_SETTINGS = "distro-settings",
    PRINT_TEMPLATE_SELECTOR = "distro-print-template-selector",
    UOM_LIST = "distro-uom-list-dd"
}

export enum PAYMENT_ENTRY_TAG {
    LIST = "payment-entry-list"
}

export enum PURCHASE_ORDER_TAGS {
    LIST = "purchase-order-list",
    VIEW = "purchase-order-view-",
    PURCHASE_RECEIPT_LIST = "purchase-receipt-list-",
    PURCHASE_ORDER_SUP_DD = "DD-new-purchase-order-sup",
    PURCHASE_ORDER_ITEM_DD = "DD-new-purchase-order-items",
    GET_CONNECTIONS = "get-connections"
}

export enum STOCK_RECONCILIATION_TAG {
    LIST = "stock-reconciliation-list",
    DIFFERENCE_ACCOUNTS = "difference-acounts-dd",
    WAREHOUSE_LIST_DD = "warehouse-list-dd"
}

export enum PURCHASE_INVOICE_TAGS {
    LIST = "purchase-invoice",
    VIEW = "purchase-invoice-view-",
    PAYMENTS = "purchase-invoice-payments-",
    PURCHASE_INVOICE_SUP_DD = "DD-new-purchase-invoice-sup",
    PURCHASE_INVOICE_ITEM_DD = "DD-new-purchase-invoice-item",
    PURCHASE_RECEIPTS_LIST = "purchase-receipt-list-"
}

export enum PURCHASE_INVOICE_RETURN_TAGS {
    LIST = "purchase-invoice-return",
    VIEW = "purchase-invoice-return-view-",
    PAYMENTS = "purchase-invoice-retrun-payments-",
    PURCHASE_INVOICE_SUP_DD = "DD-new-purchase-invoice-sup",
    PURCHASE_INVOICE_ITEM_DD = "DD-new-purchase-invoice-item",
    PURCHASE_RECEIPTS_LIST = "purchase-receipt-list-"
}

export enum PURCHASE_RECEIPT_TAGS {
    LIST = "purchase-receipt",
    VIEW = "purchase-receipt-view-",
    PURCHASE_INVOICE_LIST = "purchase-invoice-list-",
    PURCHASE_RECEIPT_SUPPLIER_DD = "purchase-receipt-suppplier-dd",
    PURCHASE_RECEIPT_ITEM_DD = "purchase-receipt-item-dd",
    ITEMS_WAREHOUSE_ALLOCATIONS = "purchase-receipt-item-warehouse-allocation",
}

export enum CUSTOMER_TAGS {
    LIST = "customer-list",
    VIEW = "customer-view-",
    GET_CUSTOMER_WISE_SI = "CWSI",
    GET_CUSTOMER_WISE_PE = "CWPE",
    CUSTOMER_WISE_UNALLOCATED_PE_LIST = "customer-unallocated-pe-list",
    GET_CREDIT_LIMITS = "get-limits",
    GET_CREDIT_LIMIT_STATUS = "get-limits-status",
    VIEW_CONTACT = "view-customer-contact",
    VIEW_VEHICLE = "view-customer-vehicle",
    VEHICLE_INVOICE_LIST = "customer-vehicle-invoice-list",
    VEHICLE_LIST_FOR_FILTER_DD = "customer-vehicle-invoice-vehicle-filter-dd",
    GET_GENERAL_STAT_CARDS_VALUES = "customer-general-stat-card-values"
}

export enum REPORT_TAGS {
    GET_REPORT_SETTINGS = "get-report-settings",
    GET_SHIFT_SUMMARY_FOR_DSD = "get-shift-summary-for-dsd",
    GET_INVOICES_SUMMARY_FOR_DSD = "get-invoice-summary-for-dsd",
    GET_PURCHASES_SUMMARY_FOR_DSD = "get-purchases-summary-for-dsd",
    GET_STOCK_SUMMARY_FOR_DSD = "get_stock_summary_for_dsd",
    GET_PAYMENT_ENTRY_SUMMARY_FOR_DSD = "get_payment_entry_summary_for_dsd",
    GET_SERVICE_INVOICES_SUMMARY_FOR_DSD = "get_service_invoices_summary_for_dsd",
    FUEL_SALES_SUMMARY_REPORT = "fuel-sales-summary-report",
    PUMPER_SALARY_REPORT = "pumper-salary-report",
    PUMPER_COMMISSION = "pumper-commission-salary-report",
    ITEM_PAR_LEVEL_REPORT = "item-par-level-report",
    FUEL_STOCK_BALANCE_REPORT = "fuel-stock-balance-report",
    CUSTOMER_RECEIVABLE_BALANCE_REPORT = "customer-receivable-balance-report",
    FUEL_DAY_FINAL_REPORT_V2 = 'fuel-day-final-report-v2'
}

export enum COOP_REPORT_TAGS {
    VIEW = "coop-report-view",
    GET_FORM_REPORT_LIST = "get-form-report-list",

    GET_FORM14A = "get-form-14-a",
    GET_FORM9B = "get-form-9-b",
    GET_FORM20 = "get-form-20",
    GET_FORM21C = "get-form-21-c",
    GET_FORM15 = "get-form-15",
}

export enum COOP_REPORT_V2_TAGS {
    VIEW = "coop-report-v2-view",
    GET_FORM_REPORT_LIST = "get-form-report-v2-list",

    GET_FORM14A = "get-form-14-a",
    GET_FORM9B = "get-form-9-b",
    GET_FORM20 = "get-form-20",
    GET_FORM21C = "get-form-21-c",
    GET_FORM15 = "get-form-15",
}

export enum COOP_REPORT_V3_TAGS {
    VIEW = "coop-report-v3-view",
    GET_FORM_REPORT_LIST = "get-form-report-v3-list",

    GET_FORM14A = "get-form-14-a",
    GET_FORM9B = "get-form-9-b",
    GET_FORM20 = "get-form-20",
    GET_FORM21C = "get-form-21-c",
    GET_FORM15 = "get-form-15",
}

export enum STOCK_REPORTS_TAGS {
    STOCK_LEDGER = "stock-ledger-report",
    STOCK_BALANCE = "stock-balance-report",
    STOCK_SUMMARY = "stock-summary-report",
    STOCK_LEDGER_ENTRY = "stock-ledger-entry-report",
    STOCK_REPORT = "stock-report",
    ITEM_MASTER_STOCK_LEDGER = "item-stock-ledger"
}

export enum ACCOUNT_REPORT_TAGS {
    FORM_20 = "form-20",
    CURRENT_ASSETS = "current-assets-report",
}

export enum DASHBOARD_TAGS {
    NUMBER_CARD_VALUES = "number-card-values",
    TODAY_SHIFT = "today-shift",
    WAREHOUSE_WISE_STOCK_VALUE = "warehouse-wise-stock-value",
    NUMBER_CARD_VALUES_FOR_FUEL = 'number-card-values-for-fuel',
    TANK_WISE_STOCK_VALUE = 'tank-wise-stock-value',
    TOP_SELLING_ITEMS = "top-selling-items",
    PURCHASE_RECEIPT_TRENDS = "purchase-receipt-trends-barchart",
    OTHER_WAREHOUSE_WISE_STOCK_VALUE = 'other-warehouse-wise-stock-value',
    MONTHLY_FUEL_PURCHASE_RECEIPT_TRENDS = 'item-wise-fuel-monthly-purchase-receipt-trends',
    MONTHLY_PURCHASE_RECEIPT_TRENDS = 'item-wise-non-fuel-monthly-purchase-receipt-trends',
    TOP_SELLING_OTHER_ITEMS = 'get-top-selling-other-items-for-dashboard',
    CALCULATE_NUMBER_CARD_VALUES = 'calculate-number-card-values-in-background',
    GET_ACCOUNT_DETAILS = 'get-account-details-for-fuel-dashboard-tables',
    GET_ACCOUNT_LEDGER = 'get-account-ledger-for-dashboard'
}


export enum SALES_DASHBOARD_TAGS {
    DAILY_FUEL_SALES = "sales-dashboard-daily-sales",
    WEEKLY_FUEL_SALES = "sales-dashboard-weekly-sales",
    MONTHLY_FUEL_SALES = "sales-dashboard-monthly-sales",
    YEARLY_FUEL_SALES = "sales-dashboard-yearly-sales",
    FUEL_SALES_SUMMARY = "sales-dashboard-fuel-sales-summary",
    QTY_SALES_WISE_FUEL_TYPE_ = "sales-dashboard-fuel-sales-summary-qty-wise",
    PUMPER_WISE_SALES = "sales-dashboard-pumper-wise-fuel-sales",
    OTHER_ITEMS_DAILY_SALES = "sales-dashboard-daily-other-item-sales",
    OTHER_ITEMS_MONTHLY_SALES = "sales-dashboard-monthly-other-item-sales",
    WEEKLY_OTHER_ITEMS_SALES = "sales-dashboard-weekly-other-item-sales",
    YEARLY_OTHER_ITEMS_SALES = "sales-dashboard-yearly-other-item-sales",
    TOP_TEN_ITEMS_OVERALL_SALES = "sales-dashboard-top-ten-items-sales",
}

export enum DIP_READING_TAGS {
    LIST = "dip-reading-list-",
    WAREHOUSE_LIST_FOR_TABS = "warehouse-list-for-tabs",
    DIP_READING_CHANGE_LOG = "dip-reading-changelog"
}

export enum SERVICE_MGT_TAGS {
    GET_VEHICLE_LIST = "vehicle-list",
    GET_VEHICLE = "vehicle",
}

export enum VEHICLE_TAGS {
    SERVICE_INVOICE = "service-invoice-by-vehicle"
}

export enum PETTY_CASH_TAGS {
    LIST = "petty-cash",
    VIEW = "petty-cash-view",
    JOURNAL_ENTRY_LIST = "journal-entry-list"
}

export enum SEARCH_TAGS {
    ITEM_GROUP = "search-item-group",
    UOM = "search-uom",
    COST_CENTER_SEARCH = "S-001",
    PUMPERS = "search-pumpers",
    PUMPS = "search-pump"
}

export enum PRINT_TEMPLATE_TAGS {
    LIST = "print-template-list",
    UPLOAD = "search-uom",
    COST_CENTER_SEARCH = "S-001"
}

export enum EXPENSES_TAGS {
    LIST = 'expenses-list-table',
    VIEW = 'expenses-view'
}

export enum EXCESS_PAYMENT_TAGS {
    LIST = 'excess-payment-list-table',
    VIEW = 'excess-payment-view',

}

export enum PAYMENT_VOUCHER_TAGS {
    LIST = 'payment-voucher-list',
    ACCOUNT_LIST = 'payment-voucher-account-list',
    VIEW = 'payment-voucher-view',
    MODE_OF_PAYMENT_LIST = "payment-voucher-mode-of-payment-list",
    GET_BANK_ACCOUNT_LIST = "get-bank-account-list",
    GET_CONTRA_ACCOUNT_LIST = "get-contra-account-list",
    GET_SUGGESTIONS_FOR_RELATED_PARTY_FOR_DD = "get-suggestions-for-related-party-for-dd"
}

export enum COMPANY_TAGS {
    GET_SETTINGS = "get-settings",
    GET_STATION_AUTOMATION_SETTINGS = "get-station-automation-settings",
    GET_SIDEBAR_PERMISSION = "get-sidebar-permission",
    USER_ROLE_LIST = "sidebar-user-role-list",
    GET_SIDEBAR_TREE = "get-sidebar-tree",
    GET_ROUTE_TREE = "get-route-tree",
    UPLOAD_PAYMENT_PROOF = "upload-payment-proof",
    SYSTEM_PAYMENT_LIST = "system-payment-list",
    SYSTEM_PAYMENT_RECORD = "system-payment-record",
    GET_ALL_USERS_WITH_FSMS_ROLES = "get-all-users-with-fsms-roles"
}

export enum PRINT_RECEIVABLES_STATEMENT {
    print = "PRINT"
}

export enum BULK_PAYMENT_TAGS {
    GET_PAID_TO_ACCOUNTS = "bulk-payments-get-paid-to-accounts",
    GET_PAID_TO_ACCOUNTS_FOR_SUPPLIERS = "bulk-payments-get-paid-to-accounts-for-suppliers",
    GET_DEFAULT_ACCOUNT = "bulk-payments-get-default-account",
    GET_DEFAULT_PAYABLE_ACCOUNT = "bulk-payments-get-default--payable-account",
}

export enum PRICING_RULE_TAGS {
    LIST = "pricing-rule-list",
    VIEW = "pricing-rule-view"
}

export enum BANK_ENTRIES_TAGS {
    LIST = "bank-entries-list",
    GET_DESTINATION_ACCOUNTS = "get-destination-accounts-dd",
    VIEW = "view-bank-entry",
    VIEW_SOURCE_ACCOUNT_DD = "view-bank-entry-source-account-dd",
    VIEW_DESTINATION_ACCOUNT_DD = "view-bank-entry-destination-account-dd",
    JOURNAL_LIST = "bank-entries-jpurnal-list"
}

export enum JOURNAL_ENTRY {
    VIEW = "journal-entry-view"
}

export enum ITEM_PRICE {
    VIEW = "item-price-view"
}

export enum WORKSHEET_TAG {
    SHIFT_WS_LIST = "shift-worksheet-list",
    VIEW = "shift-worksheet-view",
    NEW_CUSTOMER_DD = "shift-new-worksheet-customer-dd",
    PUMPS_DD = "shift-new-worksheet-pumps-dd",
    VIEW_EDIT_CUSTOMER_DD = "shift-view-edit-worksheet-customer-dd",
    VIEW_ADD_CUSTOMER_DD = "shift-view-add-worksheet-customer-dd",
    LIST = "worksheet-list",
    ASSIGN_WORKSHEET_LIST_TABLE = "shift-worksheet-list-assign-table",
    GET_PUMPER_DD = "shift-new-worksheet-pumper-dd",
}

export enum BOM_ITEMS_TAG {
    LIST = "bom-items-list",
    VIEW = "view-bom-item",
    WORK_ORDER = "view-bom-item-work-order-list"
}

export enum TAGS_TAGS {
    LIST_DD = "TAGS_LIST_DD",
    VIEW = "TAGS_VIEW",
    GET = "GET_TAGS",
}

export enum ITEM_PRICE_UPDATE_TAGS {
    LIST = "item-price-update-list",
    VIEW = "item-price-update-view",
    ITEM_PRICE_UPDATE_ITEM_DD = "DD-new-item-price-update-items"
}

export enum SHADCN_TAGS {
    GET_CHANGELOG = "GET_CHANGELOG"
}

export enum GLOBAL_SEARCH_TAGS {
    GET_LIST = "LIST",
    SERVICE_INV_SEARCH_RESULT = "SERVICE_INV_SEARCH_RESULT-",
    INV_SEARCH_RESULT = "INV_SEARCH_RESULT-",
    PAYMENT_ENTRY_SEARCH_RESULT = "PAYMENT_ENTRY_SEARCH_RESULT-",
    PURCHASE_INVOICE_SEARCH_RESULT = "PURCHASE_INVOICE_SEARCH_RESULT-",
    PURCHASE_RECEIPT_SEARCH_RESULT = "PURCHASE_RECEIPT_SEARCH_RESULT-",
    PURCHASE_ORDER_SEARCH_RESULT = "PURCHASE_ORDER_SEARCH_RESULT-",
    SHIFT_SEARCH_RESULT = "SHIFT_SEARCH_RESULT-",
    ITEM_SEARCH_RESULT = "ITEM_SEARCH_RESULT-",
    VEHICLE_SEARCH_RESULT = "GET_VEHICLE_SEARCH_RESULT"
}

export enum ACCOUNTS_TAG {
    VIEW_ACCOUNT = "VIEW_ACCOUNT",
    LIST = "ACCOUNT_LIST",
    GET_PARENT_ACCOUNTS_DD = "GET_PARENT_ACCOUNTS_LIST_DD",
    GET_ACCOUNT_TREE = "GET_ACCOUNTS_TREE",
    ACCOUNT_LIST_DD = "GET_ACCOUNT_LIST_FOR_DROP_DOWN"
}


export enum CREDIT_LIMIT_APPROVAL_TAG {
    GET_LIST = 'get-list-',
    GET = "get"
}

export enum CONNECTION_TAGS {
    GET_CONNECTIONS = 'get-connections-'
}

export enum GL_ACCOUNT_DETERMINATION_TAGS {
    GET_ITEM_GL_DETERMINATION_LIST = 'ITEM_GL_DETERMINATION_LIST',
    GET_ITEM_GROUP_GL_DETERMINATION_LIST = 'ITEM_GROUP_GL_DETERMINATION_LIST',
    GET_ACCOUNT_LIST_DD = "GET_ACCOUNT_LIST_FOR_GL_DETERMINATION_DD",
    VIEW = "VIEW_GL_DETERMINATION"
}

export enum LEDGER_TAGS {
    GET_ACCOUNTING_LEDGER = 'GET_ACCOUNTING_LEDGER',
    GET_STOCK_LEDGER = 'GET_STOCK_LEDGER'
}

export enum MODE_OF_PAYMENT_TAGS {
    GET_LIST = 'GET_MODE_OF_PAYMENT_LIST',
    VIEW = 'VIEW_MODE_OF_PAYMENT'
}

export enum JOURNAL_ENTRY_TAGS {
    VIEW = "JOURNAL_ENTRY_VIEW",
    PARTY_TYPE_FOR_JOURNAL_ENTRY = "PARTY_TYPE_FOR_JOURNAL_ENTRY",
    PARTY = "PARTY_FOR_JOURNAL_ENTRY",
    LIST = "JOURNAL_ENTRY_LIST",
    PARTY_TYPE_LIST_DD = "PARTY_TYPE_LIST_DD"
}

export enum ATTENDANCE_TAG {
    VIEW = "attendance-view",
    LIST = "attendance-list",
}

export enum SHIFT_PERIOD_TAGS {
    LIST = "shift-period-list",
    VIEW = "shift-period-view"
}

export enum ASSESTS_TAG {
    LIST = "assests-list",
    VIEW = "assests-view"
}

export enum BANK_TRANSACTION_TAG {
    LIST = "bank-transaction-list",
    VIEW = "bank-transaction-view"
}

export enum SALARY_COMPONENT_TAG {
    LIST = "salary-component-list",
    VIEW = "salary-component-view",
    ACCOUNTS_DD = "salary-component-accounts-dd",
}

export enum SALARY_STRUCTURE_TAG {
    LIST = "salary-structure-list",
    VIEW = "salary-structure-view",
    ASSIGNMENT_TABLE = "salary-structure-assignments",
    SALARY_COMPONENTS_EARNING_DD = "salary-structure-salary-component-earning-dd",
    SALARY_COMPONENTS_DEDUCTION_DD = "salary-structure-salary-component-deduction-dd",
}

export enum SALARY_STRUCTURE_ASSIGMENT_TAG {
    LIST = "salary-structure-assigment-list",
    VIEW = "salary-structure-assigment-view",
    EMPLOYEE_LIST = "salary-structure-assigment-employee-list",
    EMPLOYEE_LIST_SINGLE_DD = "salary-structure-single-assigment-employee-dd",
    SALARY_STRUCTURE_LIST_SINGLE_DD = "salary-structure-single-assigment-salary-structure-dd"
}

export enum SALARY_PAYROLL_ENTRY_TAG {
    LIST = "salary-payroll-entry-list",
    VIEW = "salary-structure-view",
    SALARY_PAYROLL_ACCOUNT_TAG = "salary-payroll-entry-payment-account",
    EMPLOYEE_LIST_DD = "salary-payroll-entry-employee-list",
    SALARY_SLIPS = "salary-payroll-entry-employee-list-salary-slips",
    JOURNAL_ENTRIES = "salary-payroll-entry-employee-list-journal-entry",
}

export enum SALARY_SLIP_TAG {
    LIST = "salary-slip-list",
    VIEW = "salary-slip-view",
    SALARY_PAYROLL_ACCOUNT_TAG = "salary-payroll-entry-payment-account",
    EMPLOYEE_LIST_DD = "salary-payroll-entry-employee-list",
    SALARY_SLIPS = "salary-payroll-entry-employee-list-salary-slips"
}

export enum SUPPLIER_GROUP_TAGS {
    LIST = "supplier-group-list"
}

export enum CUSTOMER_GROUP_TAGS {
    LIST = "customer-group-list"
}


export enum CHEQUE_PAYMENTS_TAGS {
    LIST = "cheque-payments-list",
    VIEW = "cheque-payments-view"
}

export enum DELIVERY_NOTE_TAGS {
    LIST = "delivery-note-list",
    VIEW = "delivery-note-view",
    ITEMS_DD = "delivery-note-items-dd"
}

export enum DEBIT_NOTE_CREATION_TAG {
    LIST = "debit-note-creation-list",
    GET = "debit-note-creation-view",
    GET_OUTSTANDING_INVOICES_FOR_SUPPLIERS = "ro_dist.api.debit_note_creation.get_outstanding_invoices_for_suppliers",
}

export enum CREDIT_NOTE_CREATION_TAG {
    LIST = "credit-note-creation-list",
    GET = "credit-debit-note-creation-view",
    GET_OUTSTANDING_INVOICES_FOR_SUPPLIERS = "outstanding-sales-invoice-credit-note-creation",
}

export enum UOM_TAGS {
    LIST = "uom-list",
    VIEW = "uom-VIEW",
}
