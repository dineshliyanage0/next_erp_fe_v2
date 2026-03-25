export enum ITEM_MASTER {
    GET_ITEM_PRICES_LIST = "ro_dist.api.item_master.get_item_price_list",
    GET_ITEM_GROUP_LIST = "ro_dist.api.item_master.get_item_group_list",
    GET_UOM_LIST = "ro_dist.api.item_master.get_uom_list",
    GET_STOCK_LEVELS = "ro_dist.api.item_master.get_stock_value",
    GET_WAREHOUSE_LIST = "ro_dist.api.item_master.get_warehouse_list",
    GET_ITEM_WAREHOUSE_LIST = "ro_dist.api.item_master.get_item_warehouse_list",
    STOCK_TRANSFER = "erpnext.stock.doctype.stock_entry.stock_entry_utils.make_stock_entry",
    GET_PRICE_LIST = "ro_dist.api.item_master.get_price_list",
    GET_WAREHOUSE_LIST_BY_ITEM_GROUP = "ro_dist.api.item_master.get_warehouse_list_by_item_group",
    ADD_ITEM_PRICE = "ro_dist.api.item_master.insert",
    GET_ITEM_TAX_INFO = "ro_dist.api.item_master.get_item_tax_information",
    GET_ITEM_STOCK_LEDGER = "ro_dist.api.item_master.get_item_stock_ledger",
    GET_WAREHOUSE_LIST_FOR_STOCK_LEDGER = "ro_dist.api.item_master.get_warehouse_list_for_stock_ledger",
    GET_LIST = "ro_dist.api.item_master.get_list",
    GET = "ro_dist.api.item_master.get",
    GET_WAREHOUSES_FOR_RE_ORDER_LEVELS = "ro_dist.api.item_master.get_item_warehouses_for_re_order_levels",
    SET_RE_ORDER_LEVELS_FOR_ITEM = "ro_dist.api.item_master.add_item_reorder_level",
    ITEM_RE_ORDER_LEVEL_LIST = "ro_dist.api.item_master.get_item_par_levels",
    DELETE_ITEM_RE_ORDER_LEVEL = "ro_dist.api.item_master.delete_item_reorder_level",
    UPDATE_RE_ORDER_LEVEL_FOR_A_ITEM = "ro_dist.api.item_master.update_item_reorder_level",
    ADD_ITEM_TAX = "ro_dist.api.item_master.add_item_tax",
    GET_ITEM_TAX_LIST = "ro_dist.api.item_master.get_item_tax_list",
    DELETE_ITEM_TAX = "ro_dist.api.item_master.delete_item_tax",
    GET_ACCOUNTS_FOR_SERVICE_ITEMS = "ro_dist.api.item_master.get_accounts_for_service_item"
}

export enum CUSTOMER {
    GET_CUSTOMER_WISE_SO = "ro_dist.api.customer.get_customer_wise_sales_orders",
    GET_CUSTOMER_WISE_SI = "ro_dist.api.customer.get_customer_wise_sales_invoices",
    GET_CUSTOMER_WISE_PE = "ro_dist.api.customer.get_customer_wise_payment_entries",
    GET_CUSTOMER_WISE_UNALLOCATED_PE_LIST = "ro_dist.api.customer.get_customer_wise_unallocated_payment_entries",
    GET_CUSTOMER_GROUP_LIST = "ro_dist.api.customer.get_customer_group_list",
    GET_CUSTOMER_TERRITORY_LIST = "ro_dist.api.customer.get_territory_list",
    GET_CUSTOMER_LIST = "ro_dist.api.customer.get_customer_list",
    GET_CUSTOMER = "ro_dist.api.customer.get_customer",
    GET_CUSTOMER_OUTSTANDING = "ro_dist.api.customer.get_customer_outstanding",
    GET_PUMPER_LIST_FOR_DROPDOWN = "ro_dist.api.customer.get_pumper_list_for_dropdown",
    GET_CREDIT_LIMITS = "ro_dist.api.customer.get_credit_limits",
    SET_CREDIT_LIMITS = "ro_dist.api.customer.set_credit_limit",
    DELETE_CREDIT_LIMIT = "ro_dist.api.customer.delete_credit_limit",
    GET_CUSTOMER_CREDIT_LIMIT_STATUS = "ro_dist.api.customer.get_credit_limit_status",
    GET_CONTACTS = "ro_dist.api.customer.get_contacts",
    UPDATE_CONTACT = "ro_dist.api.customer.update_contact",
    CREATE_CONTACT = "ro_dist.api.customer.create_contact",
    GET_CUSTOMER_VEHICLES = "ro_dist.api.customer.get_customer_vehicles",
    GET_CUSTOMER_VEHICLE_INVOICES = "ro_dist.api.customer.get_customer_vehicle_invoice_list",
    GET_PAYMENT_TERMS_FOR_DD = "ro_dist.api.customer.get_payment_terms_for_dd",
    GET_GENERAL_STAT_CARDS_VALUES = "ro_dist.api.customer.get_general_stat_cards_values",
    GET_SALES_PARTNERS_DD = "ro_dist.api.customer.get_sales_partners_dd",

}

export enum EMPLOYEE {
    NEW = "ro_dist.api.employee.new",
    GET_EMPLOYEE_LIST = "ro_dist.api.employee.get_employee_list",
    GET_EMPLOYEE = "ro_dist.api.employee.get_employee",
    GET_EMPLOYEE_LIST_FOR_DROPDOWN = "ro_dist.api.employee.employee_list_for_dropdown",
    GET_SALARY_SLIPS = "ro_dist.api.employee.salary_slips",
}

export enum EMPLOYEE_ADVANCE {
    NEW = "ro_dist.api.employee_advance.new",
    LIST = "ro_dist.api.employee_advance.list",
    GET = "ro_dist.api.employee_advance.get",
    GET_PAYMENT_ENTRY_LIST = "ro_dist.api.employee_advance.get_payment_entry_list",
}

export enum PUMP {
    CREATE = "ro_dist.api.pump.create",
    LIST = "ro_dist.api.pump.get_list",
    GET_WAREHOUSE_LIST = "ro_dist.api.pump.get_warehouse_list",
    GET_ITEM_LIST = "ro_dist.api.pump.get_item_list",
    GET_PUMP = "ro_dist.api.pump.get_pump",
}

export enum PUMPER {
    GET_PUMPER_LIST = "ro_dist.api.pumper.get_pumper_list",
    GET_PUMPER = "ro_dist.api.pumper.get_pumper",
    GET_PUMPER_WISE_SO_LIST = "ro_dist.api.pumper.get_pumper_wise_sales_order_list",
    GET_PUMPER_WISE_SI_LIST = "ro_dist.api.pumper.get_customer_wise_sales_invoice_list",
    UPDATE_PUMPER = "ro_dist.api.pumper.update",
    ADD_PUMPER = "ro_dist.api.pumper.insert",
    DELETE_PUMPER = "ro_dist.api.pumper.delete",
    CREATE_EMPLOYEE_ACCOUNT = "ro_dist.api.pumper.create_employee_account",
    GET_PUMPER_OVERPAYMENT_LIST = "ro_dist.api.pumper.get_pumper_wise_unallocated_payment_entries",
}

export enum SHIFT {
    CREATE = "ro_dist.api.shift.create",
    LIST = "ro_dist.api.shift.get_list",
    GET_SHIFT_PERIOD = "ro_dist.api.shift.get_shift_period",
    GET_SHIFT_LINES = "ro_dist.api.shift.get_shift_lines",
    GET_SHIFT = "ro_dist.api.shift.get_shift",
    SEARCH_STOCK_RECONCILIATION = "ro_dist.api.shift.search_stock_reconciliation",
    SEARCH_PUMPER = "ro_dist.api.shift.search_pumper",
    SEARCH_PUMP = "ro_dist.api.shift.search_pump",
    GET_PUMP_DETAILS = "ro_dist.api.shift.get_pump_details",
    GET_OTHER_SALES_INVOICES = "ro_dist.api.shift.get_other_sales_invoices",
    GET_OTHER_SALES_COUNT = "ro_dist.api.shift.get_other_sales_invoices_count",
    GET_SHIFT_SALES_INVOICES = "ro_dist.api.shift.get_shift_sales_invoices",
    GET_SHIFT_SALES_COUNT = "ro_dist.api.shift.get_shift_sales_invoices_count",
    GET_INTERIM_PAYMENT_LIST_BY_SHIFT = "ro_dist.api.shift.get_interim_payment_list_by_shift",
    GET_ASSIGNED_PUMPER_LIST = "ro_dist.api.shift.get_assigned_pumper_list",
    NEW_INTERIM_PAYMENT = "ro_dist.api.shift.new_interim_payment",
    UPDATE_INTERIM_PAYMENT = "ro_dist.api.shift.update_interim_payment",
    ASSIGN_NEW_EMP = "ro_dist.api.shift.assign_new_emp",
    GET_CREDIT_INVOICE_LIST = "ro_dist.api.shift.get_credit_invoice_list",
    GET_CASH_INVOICE_LIST = "ro_dist.api.shift.get_cash_invoice_list",
    GET_CARDS_INVOICE_LIST = "ro_dist.api.shift.get_cards_invoice_list",
    GET_NUMBER_CARD_VALUES = "ro_dist.api.shift.get_number_card_values",
    GET_OPEN_SHIFT = "ro_dist.api.shift.get_open_shift",
    PRINT = "ro_dist.api.shift.print_shift",
    GET_PUMPS_FOR_SHIFT_ASSIGNMENT = "ro_dist.api.shift.get_pumps_for_shift_assignment",
    UPDATE_INTERIM_ALLOCATION = "ro_dist.api.shift.update_interim_allocation",
    DELETE_INTERIM_PAYMENT = "ro_dist.api.shift.delete_interim_payment",
    GET_PUMPS_LIST_FOR_TABS = "ro_dist.api.shift.get_pump_list_for_tab",
    GET_SALES_INVOICES_BY_PUMP = "ro_dist.api.shift.get_sales_invoices_by_pump",
    GET_SALES_INVOICES_BY_PUMP_WITH_FILTERS = "ro_dist.api.shift.get_sales_invoices_by_pump_with_filters",
    GET_PUMP_TUPLE_VALUES_FOR_PUMP_TAB = "ro_dist.api.shift.pump_tuple_card_values",
    PRINT_WORKSHEETS = "ro_dist.api.worksheet.bulk_print_worksheet",
    PRINT_SHIFT_FINAL_REPORT = "ro_dist.api.shift.print_daily_final_report",
    PRINT_WORKSHEETS_V2 = "ro_dist.api.worksheet.bulk_print_worksheet_v2",
    REPORT_GET_SHIFT_SALES = "ro_dist.api.shift.get_shift_sales_report",
    REPORT_GET_SHIFT_SALES_BY_GROUPS = "ro_dist.api.shift.get_shift_sales_report_by_groups",
    REPORT_GET_SHIFT_SALES_DETAILS = "ro_dist.api.shift.get_shift_sales_details_report",
    GET_SHIFT_RELATED_PAYMENT_LIST = "ro_dist.api.shift.get_shift_related_payment_list",
    AMEND_SHIFT = "ro_dist.api.shift.amend_shift",
    SUBMIT_SHIFT = "ro_dist.api.shift.submit_shift",
    CLOSE_PUMP = "ro_dist.api.shift.close_pump",
    OPEN_PUMP = "ro_dist.api.shift.open_pump",
    GET_IN_READING_FOR_PUMP = "ro_dist.api.shift.get_in_reading_for_pump",
    UPDATE_SHIFT_LINE = "v.api.shift.update_shift_line",
    GET_PUMP_FOR_SHIFT_LINE_UPDATE = "ro_dist.api.shift.get_pump_for_shift_line_update"
}

export enum PRICE_LIST {
    GET_CURRENCY_LIST = "ro_dist.api.price_list.get_currency_list",
    GET_COUNTRY_LIST = "ro_dist.api.price_list.get_country_list",
}

export enum ITEM_GROUP {
    GET_ITEMS_FOR_GROUP = "ro_dist.api.item_group.get_items_for_group",
}


export enum GL_DETERMINATION {
    GET_ITEM_GL_DETERMINATION = "ro_dist.api.gl_determination.get_item_gl_determination",
    GET_ITEM_GROUP_GL_DETERMINATION = "ro_dist.api.gl_determination.get_group_item_gl_determination",
    GET_GL_DETERMINATION = "ro_dist.api.gl_determination.get_gl_account_determination",
    GET_ACCOUNTS_LIST = "ro_dist.api.gl_determination.get_accounts_list_dropdown",
}

export enum COMMON {
    SEARCH = "ro_dist.api.search.search_link",
    SEARCH_V2 = "ro_dist.api.search.search_link_v2",
    GET_PRINT_TEMPLATES = "ro_dist.api.docx_template.get_print_templates",
    FMS_SETTINGS = "ro_dist.api.fms_settings.get_fms_settings",
    GET_STOCK_REC_DETAILS_REPORT = "ro_dist.api.report.get_stock_reconciliations",
    GET_ITEM_LIST_FOR_DD = "ro_dist.api.item_master.get_items_for_dropdown",
    GET_ITEM_LIST_FOR_PURCHASE_DD = "ro_dist.api.item_master.get_items_for_purchase_dropdown",
    GET_ITEM_LIST_WITHOUT_FUEL_FOR_DD = "ro_dist.api.item_master.get_items_without_fuel_for_dropdown",
    GET_ITEMS_FOR_PURCHASE_INVOICE = "ro_dist.api.item_master.get_items_for_purchase_invoice_dropdown",
    MAKE_MAPPED_DOC = "frappe.model.mapper.make_mapped_doc"
}

export enum WAREHOUSE {
    CREATE = "ro_dist.api.warehouse.create",
    LIST = "ro_dist.api.warehouse.get_list",
    GET_WAREHOUSE_TYPE = "ro_dist.api.warehouse.get_warehouse_types",
}

export enum STOCK_TRANSFER {
    LIST = "ro_dist.api.stock_transfer.get_list",
    GET_WAREHOUSE_LIST = "ro_dist.api.stock_transfer.get_warehouse_list",
    GET_ITEM_LIST = "ro_dist.api.stock_transfer.get_item_list",
    GET_STOCK_ENTRY_TYPE_LIST = "ro_dist.api.stock_transfer.get_stock_entry_type",
    GET_STOCK_ENTRY_BASIC_RATE = "ro_dist.api.stock_transfer.get_stock_entry_basic_rate",
}

export enum SALES_INVOICE {
    LIST = "ro_dist.api.sales_invoice.get_list",
    GET_ITEM_EXTRA_DETAILS = "ro_dist.api.sales_invoice.get_item_extra_details",
    GET_PAYMENT_ENTRY = "ro_dist.api.sales_invoice.get_payment_entry",
    GET_ITEM_AVAILABLE_WAREHOUSES = "ro_dist.api.sales_invoice.get_item_available_warehouses",
    GET_PUMPS = "ro_dist.api.sales_invoice.get_pump_list",
    PRINT_INVOICE = "ro_dist.api.sales_invoice.print_sales_invoice",
    PRINT_TAX_INVOICE = "ro_dist.api.sales_invoice.print_tax_sales_invoice",
    MAKE_PAYMENT_ON_ACCOUNT = "ro_dist.api.sales_invoice.make_payment_on_account",
    GET = "ro_dist.api.sales_invoice.get",
    GET_ITEM_PRICE = "ro_dist.api.sales_invoice.get_item_price",
    GET_ITEM_PRICE_WITH_PRICE_RULES = "ro_dist.api.sales_invoice.get_item_price_with_pricing_rules",
    ENABLE_PRICE_RULE = "ro_dist.api.sales_invoice.is_price_rule_enabled",
    MAPPING_API = 'frappe.model.mapper.make_mapped_doc',
    GET_RETURN_INVOICE_MAPPED_MODEL = 'erpnext.accounts.doctype.sales_invoice.sales_invoice.make_sales_return',
    GET_CREDIT_APPROVAL = 'ro_dist.api.sales_invoice.get_credit_approval_status',
    GET_PAYMENT_TERMS = 'ro_dist.api.sales_invoice.get_customer_payment_terms',
    GET_HTML_PRINT = "frappe.www.printview.get_html_and_style",
    GET_SALES_PERSON_DD = 'ro_dist.api.sales_invoice.get_sales_persons_dd',
}

export enum SALES_INVOICE_RETURN {
    LIST = "ro_dist.api.sales_invoice_return.get_list",
    GET_ITEM_EXTRA_DETAILS = "ro_dist.api.sales_invoice_return.get_item_extra_details",
    GET_PAYMENT_ENTRY = "ro_dist.api.sales_invoice_return.get_payment_entry",
    GET_ITEM_AVAILABLE_WAREHOUSES = "ro_dist.api.sales_invoice_return.get_item_available_warehouses",
    GET_PUMPS = "ro_dist.api.sales_invoice_return.get_pump_list",
    PRINT_INVOICE = "ro_dist.api.sales_invoice_return.print_sales_invoice",
    PRINT_TAX_INVOICE = "ro_dist.api.sales_invoice_return.print_tax_sales_invoice",
    MAKE_PAYMENT_ON_ACCOUNT = "ro_dist.api.sales_invoice_return.make_payment_on_account",
    GET = "ro_dist.api.sales_invoice_return.get",
    GET_ITEM_PRICE = "ro_dist.api.sales_invoice_return.get_item_price",
    GET_ITEM_PRICE_WITH_PRICE_RULES = "ro_dist.api.sales_invoice_return.get_item_price_with_pricing_rules",
    ENABLE_PRICE_RULE = "ro_dist.api.sales_invoice_return.is_price_rule_enabled",
}

export enum PAYMENT_ENTRY {

}

export enum SERVICE_INVOICE {
    LIST = "ro_dist.api.service_invoice.get_list",
    PRINT = "ro_dist.api.service_invoice.print_service_invoice",
    GET_SERVICE_COST_COMPONENTS = "ro_dist.api.service_cost_component.get_list_for_invoice",
    UPDATE_COST_COPMONENT = "ro_dist.api.service_cost_component.update_check_list"
}

export enum SUPPLIER {
    GET_SUPPLIER_GROUP_LIST = "ro_dist.api.supplier.get_supplier_group_list",
    SUPPLIER_UPDATE = "ro_dist.api.supplier.update",
    GET_PURCHASE_RECEIPTS = "ro_dist.api.supplier.get_purchase_receipts",
    GET_CONTACTS = "ro_dist.api.supplier.get_contacts",
    UPDATE_CONTACT = "ro_dist.api.supplier.update_contact",
    CREATE_CONTACT = "ro_dist.api.supplier.create_contact",
    GET_LIST = 'ro_dist.api.supplier.get_list',
    GET_SUPPLIER_PURCHASE_INVOICE_LIST = 'ro_dist.api.supplier.get_supplier_purchase_invoice_list',
    GET_SUPPLIER_PAYMENTS = 'ro_dist.api.supplier.get_supplier_payment_list',
    GET_SUPPLIER_OVER_PAID_PAYMENTS = 'ro_dist.api.supplier.get_supplier_wise_unallocated_payments',
    GET_SUPPLIER_STAT_CARD_VALUES = 'ro_dist.api.supplier.get_supplier_general_stat_cards_values',
    GET_SUPPLIER_TYPE_DD = 'ro_dist.api.supplier.supplier_types_dd'
}

export enum SALES_ORDER {
    LIST = "ro_dist.api.sales_order.get_list",
    GET_SALES_INVOICE_BY_SALES_ORDER = "ro_dist.api.sales_order.get_sales_invoice_by_sales_order_id",
    MAKE_MAPPED_DOC = "ro_dist.api.sales_order.generate_sales_invoice_model",
    GENERATE_SALES_INVOICE = "erpnext.selling.doctype.sales_order.sales_order.make_sales_invoice",
    GET_CUSTOMER_LIST = "ro_dist.api.sales_order.get_customer_list",
    GET_PUMP_LIST = "ro_dist.api.sales_order.get_pump_list",
    GET_ITEM_LIST = "ro_dist.api.sales_order.get_item_list",
    PRINT = "ro_dist.api.sales_order.print_sales_order",
    GET_CUSTOMER_LIST_DD = "ro_dist.api.sales_order.get_customer_list_for_dd",
    GET_ITEM_EXTRA_DETAILS = "ro_dist.api.sales_order.get_item_extra_details",
    GET = "ro_dist.api.sales_order.get",
    GET_DELIVERY_NOTE_MODEL = "erpnext.selling.doctype.sales_order.sales_order.make_delivery_note"
}

export enum PAYMENT_ENTRY {
    LIST = "ro_dist.api.payment_entry.get_list",
    GET_MODE_OF_PAYMENT = "ro_dist.api.payment_entry.get_mode_of_payment",
    MODE_OF_PAYMENT_ACCOUNTS = "ro_dist.api.payment_entry.get_mode_of_payment_default_accounts",
    MODE_OF_PAYMENT_DEFAULT_ACCOUNT = "ro_dist.api.payment_entry.get_mode_of_payment_default_account",
    PARTY_ACCOUNT_DETAILS = "ro_dist.api.payment_entry.get_party_account_details",
    MODE_OF_PAYMENT_ACCOUNT_BALANCE = "ro_dist.api.payment_entry.get_account_balance",
    GET_RECEIVABLE_ACCOUNTS = "ro_dist.api.payment_entry.get_receivable_accounts",
    GET_PAYABLE_ACCOUNTS = "ro_dist.api.payment_entry.get_payable_accounts",
    GET_INTERNAL_TRANSFER_ACCOUNTS = "ro_dist.api.payment_entry.get_accounts_for_internal_transfer",
    GET_PAYMENT_ENTRY_FOR_SI = 'erpnext.accounts.doctype.payment_entry.payment_entry.get_payment_entry',
    PRINT = "ro_dist.api.payment_entry.print_payment_entry",
    GET_PAYEMENT_ENTRY_REFERENCES = "ro_dist.api.payment_entry.get_payment_entry_reference_list_for_a_payment_entry",
    GET_ACCOUNTS_FOR_PAYMENT_DEDUCTIONS = "ro_dist.api.payment_entry.get_accounts_dd"
}

export enum PURCHASE_ORDER {
    GET_PURCHASE_RECEIPT_BY_PURCHASE_ORDER = "ro_dist.api.purchase_order.get_purchase_receipts_by_purchase_order",
    GENERATE_PURCHASE_ORDER = "erpnext.buying.doctype.purchase_order.purchase_order.make_purchase_receipt",
    GET_SUPPLIER_LIST = "ro_dist.api.purchase_order.get_supplier_list",
    GET_ITEM_LIST = "ro_dist.api.purchase_order.get_item_list",
    GET_ITEM_LINE_DETAILS = "ro_dist.api.purchase_order.get_item_line_details",
    PRINT = "ro_dist.api.purchase_order.print_purchase_order",
    GET_LIST = "ro_dist.api.purchase_order.get_list",
    GET = "ro_dist.api.purchase_order.get",
    CHECK_ITEM_UPDATE_ABILITY = "ro_dist.api.purchase_order.check_item_update_ability",
    UPDATE_ITEMS = "ro_dist.api.purchase_order.update_items",
    CREATE_PR = "ro_dist.api.purchase_order.create_purchase_receipt"
}

export enum PURCHASE_INVOICE {
    MAPPING_API = 'frappe.model.mapper.make_mapped_doc',
    GET_PURCHASE_RECEIPT_MAPPED_MODEL = 'erpnext.accounts.doctype.purchase_invoice.purchase_invoice.make_purchase_receipt',
    PRINT = "ro_dist.api.purchase_invoice.print_purchase_invoice",
    TAX_PRINT = "ro_dist.api.purchase_invoice.print_tax_purchase_invoice",
    GET_LIST = "ro_dist.api.purchase_invoice.get_list",
    GET = "ro_dist.api.purchase_invoice.get_purchase_invoice",
    GET_PURCHASE_RECEIPTS_BY_PURCHASE_INVOICE = "ro_dist.api.purchase_invoice.get_purchase_receipt_by_purchase_invoice",
    CREATE_PR = "ro_dist.api.purchase_invoice.create_purchase_receipt",
    GET_RETURN_DOC = "erpnext.accounts.doctype.purchase_invoice.purchase_invoice.make_debit_note",
    GET_RETURN_INVOICE_MAPPED_MODEL = 'erpnext.accounts.doctype.purchase_invoice.purchase_invoice.make_debit_note',
}

export enum PURCHASE_INVOICE_RETURN {
    GET_LIST = "ro_dist.api.purchase_invoice_return.get_list",
    GET = "ro_dist.api.purchase_invoice_return.get",

}

export enum STOCK_RECONCILIATION {
    LIST = "ro_dist.api.stock_reconciliation.get_list",
    GET_WAREHOUSE_LIST = "ro_dist.api.stock_reconciliation.get_warehouse_list",
    GET_COST_CENTER = "ro_dist.api.stock_reconciliation.get_cost_center",
    GET_DIFFERENCE_ACCOUNTS = "ro_dist.api.stock_reconciliation.get_difference_accounts",
    GET_DIFFERENCE_ACCOUNT = "ro_dist.api.stock_reconciliation.get_difference_account",
    GET_STOCK_BALANCE = "erpnext.stock.doctype.stock_reconciliation.stock_reconciliation.get_stock_balance_for"
}

export enum PURCHASE_RECEIPT {
    MAPPING_API = 'frappe.model.mapper.make_mapped_doc',
    GET_PURCHASE_INVOICE_MAPPED_MODEL = 'erpnext.stock.doctype.purchase_receipt.purchase_receipt.make_purchase_invoice',
    GET_PURCHASE_INVOICE_BY_PURCHASE_RECEIPT = "ro_dist.api.purchase_receipt.get_purchase_invoice_by_purchase_order",
    PRINT_GRN = "ro_dist.api.purchase_receipt.print_grn",
    PRINT = "ro_dist.api.purchase_receipt.print_purchase_receipt",
    GET = "ro_dist.api.purchase_receipt.get_purchase_receipt",
    GET_LIST = "ro_dist.api.purchase_receipt.get_list",
    CREATE_PI = "ro_dist.api.purchase_receipt.create_purchase_invoice",
    ALLOCATE_ITEM_LINES = "ro_dist.api.purchase_receipt.allocate_items",
    GET_MOVABLE_WAREHOUSE_LIST = "ro_dist.api.purchase_receipt.get_movable_warehouse_with_allocations",
    GET_WAREHOUSE_LIST_DD = "ro_dist.api.purchase_receipt.get_movable_warehouse_list_dd"

}

export enum VEHICLE {
    GET_SERVICE_INVOICE = "ro_dist.api.vehicle.get_service_invoice_list",
    GET_LIST = "ro_dist.api.vehicle.get_list"
}

export enum REPORTS {
    GET_REPORT_SETTINGS = "ro_dist.api.report.get_report_settings",
    STOCK_LEDGER = "ro_dist.api.report.stock_reports.stock_ledger_report",
    STOCK_BALANCE = "ro_dist.api.report.stock_reports.stock_balance_report",
    GENERATE_REPORT = "ro_dist.api.report.stock_reports.generate_report",
    STOCK_SUMMARY = "erpnext.stock.dashboard.item_dashboard.get_data",
    STOCK_LEDGER_ENTRY_REPORT = "ro_dist.api.report.stock_reports.stock_ledger_entry_report",
    STOCK_REPORT = "ro_dist.api.report.stock_reports.stock_report",
    FULL_ACCOUNTS_RECEIVABLE = "ro_dist.api.report.accounts_receivable.accounts_receivable_full_report",
    SUMMARY_ACCOUNTS_RECEIVABLE = "ro_dist.api.report.accounts_receivable.accounts_receivable_summary_report",
    SALES_ANALITICS = "ro_dist.api.report.sales.sales_analytics",
    GENERATE_SHORT_EXCESS_REPORT = "ro_dist.api.report.short_excess_report.generate_short_excess_report",
    CURRENT_ASSETS = "ro_dist.api.report.accounting_report.current_assets.get_current_assets",
    PRINT_FUEL_DAY_FINAL_REPORT = "ro_dist.api.report.daily_report.get_fuel_day_final_report",
    PRINT_SERVICE_DAY_FINAL_REPORT = "ro_dist.api.report.daily_report.get_service_day_final_report",
    VAT_DETAILS_REPORT = "ro_dist.api.report.vat_details_report.get_vat_details_report",
    GET_SHIFT_SUMMARY_FOR_DSD = "ro_dist.api.report.day_summary_dashboard.get_shift_summary",
    GET_INVOICES_SUMMARY_FOR_DSD = "ro_dist.api.report.day_summary_dashboard.get_invoices_summary",
    GET_PURCHASES_SUMMARY_FOR_DSD = "ro_dist.api.report.day_summary_dashboard.get_purchases_summary",
    GET_STOCK_SUMMARY_FOR_DSD = "ro_dist.api.report.day_summary_dashboard.get_stock_summary",
    GET_PAYMENT_ENTRY_SUMMARY_FOR_DSD = "ro_dist.api.report.day_summary_dashboard.get_payment_entry_summary",
    GET_SERVICE_INVOICES_SUMMARY_FOR_DSD = "ro_dist.api.report.day_summary_dashboard.get_services_invoices_summary",
    GET_FUEL_SALES_SUMMARY_REPORT_DATA = "ro_dist.api.report.fuel_sales_summary_report.get_report_data",
    GET_PUMPERS_FOR_SALARY_REPORT = "ro_dist.api.report.pumper_salary_report.get_pumpers_dd",
    GET_PUMPER_SALARY_REPORT = "ro_dist.api.report.pumper_salary_report.get_pumper_salary_table_data",
    GET_PUMPER_COMMISSION = "ro_dist.api.report.pumper_salary_report.get_pumper_commission",
    PRINT_PUMPER_SALARY_REPORT = "ro_dist.api.report.pumper_salary_report.print_pumper_salary_report",
    GET_ITEM_PAR_LEVEL_REPORT = "ro_dist.api.report.stock_reports.get_item_par_level_report",
    GET_FUEL_STOCK_BALANCE_INFO = "ro_dist.api.report.stock_reports.get_fuel_stock_balance_info",
    CREATE_FUEL_STOCK_BALANCE_REPORT = "ro_dist.api.report.stock_reports.create_fuel_stock_balance_report",
    CUSTOMER_RECEIVABLE_REPORT = "ro_dist.api.report.customer_receivable_balance.get_customer_receivable_balance",
    EXPORT_ATTENDANCE_SHEET = "ro_dist.api.report.attendance_report.export_attendance_report_excel",
    GET_FUEL_DAY_FINAL_REPORT_V2 = "ro_dist.api.report.day_final_reports.get_day_final_report2",
    GET_MODE_OF_PAYMENT_REPORT = "ro_dist.api.report.mode_of_payment_report.print_mode_of_payment_report",
    PRINT_DAY_SUMMARY_REPORT = "ro_dist.api.report.day_summary_dashboard.print_day_summary_report",

}

export enum COOP_REPORTS {
    GET_RECONCILIATION_LIST_FOR_DD = "ro_dist.api.stock_reconciliation.get_reconciliation_list_for_dd",
    PRINT = "fms_coop.api.reports.print",
    CREATE = "fms_coop.api.reports.create",
    UPDATE = "fms_coop.api.reports.update",
    REGENERATE_REPORT = "fms_coop.api.reports.regenerate_report",

    PRINT_F_16B = 'fms_coop.api.reports.print_f_16b',

    GET_FORM14A = "fms_coop.api.reports.form14a.get_report",
    PRINT_FORM14A = "fms_coop.api.reports.form14a.print_report",

    GET_FORM9B = "fms_coop.api.reports.form9b.get_report",
    PRINT_FORM9B = "fms_coop.api.reports.form9b.print_report",

    GET_FORM20 = "fms_coop.api.reports.form20.get_report",
    PRINT_FORM20 = "fms_coop.api.reports.form20.print_report",

    GET_FORM21 = "fms_coop.api.reports.form21.get_report",
    PRINT_FORM21 = "fms_coop.api.reports.form21.print_report",

    GET_FORM15 = "fms_coop.api.reports.form15.get_report",
    PRINT_FORM15 = "fms_coop.api.reports.form15.print_report",
}

export enum COOP_REPORTS_V2 {
    GET_RECONCILIATION_LIST_FOR_DD = "ro_dist.api.stock_reconciliation.get_reconciliation_list_for_dd",
    PRINT = "fms_coop.api.reports.print_v2",
    CREATE = "fms_coop.api.reports.create_v2",
    UPDATE = "fms_coop.api.reports.update_v2",
    REGENERATE_REPORT = "fms_coop.api.reports.regenerate_report_v2",

    PRINT_F_16B = 'fms_coop.api.reports.print_f_16b',

    GET_FORM14A = "fms_coop.api.reports.form14a.get_report",
    PRINT_FORM14A = "fms_coop.api.reports.form14a.print_report",

    GET_FORM9B = "fms_coop.api.reports.form9b.get_report_v2",
    PRINT_FORM9B = "fms_coop.api.reports.form9b.print_report_v2",

    GET_FORM20 = "fms_coop.api.reports.form20.get_report",
    PRINT_FORM20 = "fms_coop.api.reports.form20.print_report",

    GET_FORM21 = "fms_coop.api.reports.form21.get_report",
    PRINT_FORM21 = "fms_coop.api.reports.form21.print_report",

    GET_FORM15 = "fms_coop.api.reports.form15.get_report",
    PRINT_FORM15 = "fms_coop.api.reports.form15.print_report",
}

export enum COOP_REPORTS_V3 {
    GET_RECONCILIATION_LIST_FOR_DD = "ro_dist.api.stock_reconciliation.get_reconciliation_list_for_dd",
    GET_REPORT_LIST = "fms_coop.api.reports.get_report_list",
    PRINT = "fms_coop.api.reports.print_v3",
    CREATE = "fms_coop.api.reports.create_v3",
    UPDATE = "fms_coop.api.reports.update_v3",
    REGENERATE_REPORT = "fms_coop.api.reports.regenerate_report_v3",

    PRINT_F_16B = 'fms_coop.api.reports.print_f_16b',

    GET_FORM14A = "fms_coop.api.reports.form14a.get_report",
    PRINT_FORM14A = "fms_coop.api.reports.form14a.print_report",

    GET_FORM9B = "fms_coop.api.reports.form9b.get_report_v2",
    PRINT_FORM9B = "fms_coop.api.reports.form9b.print_report_v2",

    GET_FORM20 = "fms_coop.api.reports.form20.get_report",
    PRINT_FORM20 = "fms_coop.api.reports.form20.print_report",

    GET_FORM21 = "fms_coop.api.reports.form21.get_report",
    PRINT_FORM21 = "fms_coop.api.reports.form21.print_report",

    GET_FORM15 = "fms_coop.api.reports.form15.get_report",
    PRINT_FORM15 = "fms_coop.api.reports.form15.print_report",
}

export enum MINORCERTIFICATE {
    GET_REPORT = 'ro_dist.api.report.minor_certificate.get_minor_certificate',
    GET_PRINT = 'ro_dist.api.report.minor_certificate.print_minor_certificate',
}

export enum DASHBOARD {
    NUMBER_CARD_VALUES = "ro_dist.api.dashboard.get_number_card_values",
    WAREHOUSE_WISE_STOCK_VALUE = "ro_dist.api.dashboard.get_warehouse_wise_stock_value",
    GET_FUEL_PURCHASE_RECEIPT_TRENDS = "ro_dist.api.dashboard.get_fuel_monthly_purchasing_trends",
    GET_PURCHASE_RECEIPT_TRENDS = "ro_dist.api.dashboard.get_monthly_purchasing_trends",
    OTHER_WAREHOUSE_WISE_STOCK_VALUE = "ro_dist.api.dashboard.get_other_warehouse_stock_values",
    TOP_SELLING_ITEMS = "ro_dist.api.dashboard.get_top_selling_items",
    CALCULATE_NUMBER_CARD_VALUES_FOR_FUEL = "ro_dist.api.dashboard.calculate_monthly_sales_stats",
    GET_ACCOUNT_DETAILS = "ro_dist.api.dashboard.get_current_assets",
    GET_GENERAL_LEDGER_FOR_ACCOUNTS = "ro_dist.api.dashboard.get_general_ledger_for_accounts",
}

export enum SALES_DASHBOARD {
    GET_DAILY_FUEL_SALES = "ro_dist.api.sales_dashboard.get_daily_fuel_sales_chart_data",
    GET_WEEKLY_FUEL_SALES = "ro_dist.api.sales_dashboard.get_weekly_fuel_sales_chart_data",
    GET_MONTHLY_FUEL_SALES = "ro_dist.api.sales_dashboard.get_monthly_fuel_sales_chart_data",
    GET_YEARLY_FUEL_SALES = "ro_dist.api.sales_dashboard.get_yearly_fuel_sales_chart_data",
    GET_FUEL_SALES_SUMMARY_ = "ro_dist.api.sales_dashboard.get_fuel_sales_summary_chart_data",
    GET_QTY_SALES_WISE_FUEL_TYPE_ = "ro_dist.api.sales_dashboard.get_fuel_sales_summary_by_qty_chart_data",
    PUMPER_WISE_SALES = "ro_dist.api.sales_dashboard.get_pumper_wise_monthly_sales",
    OTHER_ITEMS_DAILY_SALES = "ro_dist.api.sales_dashboard.get_daily_other_items_sales",
    OTHER_ITEMS_MONTHLY_SALES = "ro_dist.api.sales_dashboard.get_monthly_other_items_sales",
    WEEKLY_OTHER_ITEMS_SALES = "ro_dist.api.sales_dashboard.get_weekly_other_items_sales",
    YEARLY_OTHER_ITEMS_SALES = "ro_dist.api.sales_dashboard.get_yearly_other_items_sales",
    TOP_TEN_ITEMS_OVERALL_SALES = "ro_dist.api.sales_dashboard.get_overall_other_items_sales",
}

export enum ORGANIZATION {
    GET = "https://portal.dlad.io/api/method/get_distro_organization_by_code"
}

export enum USER {
    GET = "ro_dist.api.user.get_user_info",
    GET_COST_CENTER_DETAILS = "ro_dist.api.user.get_cost_center_details",
    SET_USER_COMPANY = "ro_dist.api.user.set_user_company",
}

export enum DIP_READING {
    LIST = "ro_dist.api.dip_reading.get_list",
    CREATE = "ro_dist.api.dip_reading.create",
    WAREHOUSE_LIST_DD = "ro_dist.api.dip_reading.get_warehouse_list",
    WAREHOUSE_LIST_FOR_TABS = "ro_dist.api.dip_reading.get_warehouse_list_for_tabs",
    UPDATE_DIP_READING = "ro_dist.api.dip_reading.update_dip_reading",
    GET_DIP_READING_CHANGELOG = "ro_dist.api.dip_reading.get_dip_reading_changelog",
}

export enum COMMON_METHODS {
    SEARCH = "ro_dist.api.search.search_link",
    GET_UOM_DD = "ro_dist.api.item_master.get_uom_dd"
}

export enum PETTY_CASH {
    CREATE = "ro_dist.api.petty_cash.create",
    LIST = "ro_dist.api.petty_cash.get_list",
    GET = "ro_dist.api.petty_cash.get",
    GET_SHIFT_LIST = 'ro_dist.api.petty_cash.get_shift_list',
    GET_EXPENSE_ACCOUNT_LIST = "ro_dist.api.petty_cash.get_expense_account_list",
    GET_JOURNAL_ENTRY = "ro_dist.api.petty_cash.get_journal_entry"
}

export enum PRINT_TEMPLATE {
    UPLOAD = "ro_dist.api.docx_template.upload_docx_template",
    CREATE_NEW_MULTI_TEMPLATE = "ro_dist.api.docx_template.create_new_multi_template",
    GET_TYPES = "ro_dist.api.docx_template.get_template_types",
}

export enum AUTH {
    FORGOT_PASSWORD = "ro_dist.api.auth.reset_forgot_password",
    CHANGE_PASSWORD = "ro_dist.api.auth.update_current_password"
}

export enum EXPENSES {
    GET_LIST = "ro_dist.api.expenses.get_list",
    GET = "ro_dist.api.expenses.get",
    FROM_ACCOUNTS = "ro_dist.api.expenses.get_from_accounts",
    TO_ACCOUNTS = "ro_dist.api.expenses.get_to_accounts",
    GET_JOURNAL_ENTRIES = "ro_dist.api.expenses.get_journal_entries",
}

export enum EXCESS_PAYMENT {
    GET_LIST_WISE_PUMPER = "ro_dist.api.excess_payment.get_list_by_pumper",
    GET = "ro_dist.api.excess_payment.get",
    PUMPER_DD = "ro_dist.api.excess_payment.get_pumper_list_dropdown",
    LIST = "ro_dist.api.excess_payment.get_list",
    GET_JOURNAL_ENTRIES = "ro_dist.api.excess_payment.get_journal_entries",
}

export enum PUMPER_OUTSTANDING {
    LIST = "ro_dist.api.pumper.get_pumper_outstanding_list"
}

export enum PAYMENT_VOUCHER {
    LIST = "ro_dist.api.payment_voucher.get_list",
    GET_ACCOUNT_LIST = "ro_dist.api.payment_voucher.get_account_list",
    GET_BANK_ACCOUNT_LIST = "ro_dist.api.payment_voucher.get_bank_accounts",
    GET_CASH_ACCOUNT_LIST = "ro_dist.api.payment_voucher.get_cash_accounts",
    GET_CONTRA_ACCOUNT_LIST = "ro_dist.api.payment_voucher.get_contra_accounts",
    GET_SUGGESTIONS_FOR_RELATED_PARTY_FOR_DD = "ro_dist.api.payment_voucher.suggestions_for_related_party_for_dd"
}

export enum COMPANY {
    GET_SETTINGS = "ro_dist.api.company.get_settings",
    UPDATE_SETTINGS = "ro_dist.api.company.update_settings",
    UPDATE_STATION_AUTOMATIONS = "ro_dist.api.company.update_station_automations",
    GET_SIDEBAR = "shadcn.api.sidebar.get_sidebar_config",
    GET_FSMS_ROLE_LIST = "shadcn.api.sidebar.get_roles_for_dropdown",
    UPDATE_SIDEBAR_PERMISSION = "shadcn.api.sidebar.update_sidebar_permission",
    GET_SIDEBAR_PERMISSION = "shadcn.api.sidebar.get_sidebar_permission",
    GET_ROUTE_TREE = "shadcn.api.routes.get_route_tree",
    UPDATE_ROUTE_PERMISSION = "shadcn.api.routes.update_route_permission",
    UPLOAD_PAYMENT_PROOF = "ro_dist.api.company.upload_payment_proof",
    GET_SYSTEM_PAYMENT_LIST = "ro_dist.api.company.get_system_payment_list",
    GET_SYSTEM_PAYMENT_RECORD = "ro_dist.api.company.get_system_payment_record",
    GET_ALL_USERS_WITH_FSMS_ROLES = "ro_dist.api.company.get_all_users_with_fsms_roles",
    UPDATE_USER_FSMS_ROLES = "ro_dist.api.company.update_user_fsms_roles",
}

export enum BULK_PAYMENTS {
    GET_PAID_TO_ACCOUNTS_BASED_ON_MOP = "ro_dist.api.bulk_payment.get_accounts_based_on_mop",
    GET_PAID_TO_ACCOUNTS_FOR_SUPPLIERS = "ro_dist.api.bulk_payment.get_accounts_for_suppliers",
    GET_DEFAULT_ACCOUNT = "ro_dist.api.bulk_payment.get_default_account",
    GET_DEFAULT_PAYABLE_ACCOUNT = "ro_dist.api.bulk_payment.get_default_payable_account",
    GET_OUTSTANDING_INVOICES = "ro_dist.api.bulk_payment.get_outstanding_invoices",
    GET_OUTSTANDING_INVOICES_FOR_SUPPLIERS = "ro_dist.api.bulk_payment.get_outstanding_invoices_for_suppliers",
    GET_PARTY_INFO = "ro_dist.api.bulk_payment.get_party_info",
    GET_ACCOUNT_INFO = "ro_dist.api.bulk_payment.get_account_info",
    NEW = "ro_dist.api.bulk_payment.new",
}

export enum PRICING_RULE_METHODS {
    ITEM_GROUPS_DD = "ro_dist.api.pricing_rule.get_item_groups_dd",
    CUSTOMER_GROUPS_DD = "ro_dist.api.pricing_rule.get_customer_groups_dd",
    TERRITORY_GROUPS_DD = "ro_dist.api.pricing_rule.get_territory_groups_dd",
    CURRENCY_LIST_DD = "ro_dist.api.pricing_rule.get_currency_list_dd",
    GET_PRICE_LIST = "ro_dist.api.pricing_rule.get_price_list",
    GET_DOCUMENT = "ro_dist.api.pricing_rule.get_document"
}

export enum BANK_ENTRIES {
    GET_SOURCE_ACCOUNTS = "ro_dist.api.bank_entry.get_source_accounts",
    GET_DESTINATION_ACCOUNTS = "ro_dist.api.bank_entry.get_destination_accounts",
    GET_BANK_ENTRY = "ro_dist.api.bank_entry.get_bank_entry",
    GET_JOURNAL_ENTRIES = "ro_dist.api.bank_entry.get_journal_entries",
    GET_LIST = "ro_dist.api.bank_entry.get_list",
}

export enum JOURNAL_ENTRY_METHODS {
    GET = "ro_dist.api.journal-entry.get_journal_entry",
    GET_MODE_PAYMENTS_LIST_DD = "ro_dist.api.journal-entry-v2.get_mode_of_payment_list_dd",
    GET_ACCOUNT_LIST_DD = "ro_dist.api.journal-entry-v2.get__accounts_list_dd",
    CREATE_JOURNAL_ENTRY = "ro_dist.api.journal-entry-v2.create_journal_entry",
    GET_PARTY_TYPE = "ro_dist.api.journal-entry-v2.get_party",
    GET_LIST = "ro_dist.api.journal-entry-v2.get_list"
}

export enum WORKSHEET {
    GET_PUMPERS = "ro_dist.api.worksheet.get_pumpers",
    GET_PUMPS_DD = "ro_dist.api.worksheet.get_pumps_dd",
    GET_CUSTOMER_NAME_BY_ID = "ro_dist.api.worksheet.get_customer_name_by_id",
    GET_SHIFT_WORKSHEETS = "ro_dist.api.worksheet.get_worksheets_by_shift",
    GET_SHIFT_WORKSHEET = "ro_dist.api.worksheet.get_worksheet",
    GET_PUMP_LINE_DETAILS = "ro_dist.api.worksheet.get_pump_line_details",
    GET_PUMP_LAST_READING = "ro_dist.api.worksheet.get_pump_last_reading",
    GET_ALL_WORKSHEETS = "ro_dist.api.worksheet.get_worksheet_list",
    GET_SHIFT_DD = "ro_dist.api.worksheet.get_shift_list_dd",
    GET_SHIFT_LIST_FOR_VIEW_DD = "ro_dist.api.worksheet.get_shift_list_for_view_dd",
    GET_WORKSHEETS_FOR_ASSIGN = "ro_dist.api.worksheet.get_worksheets_for_assign",
    BULK_ASSIGN_WORKSHEET = "ro_dist.api.worksheet.bulk_assign_worksheet",
    REMOVE_ASSIGN_WORKSHEET = "ro_dist.api.worksheet.remove_assign_worksheet",
    GET_ITEM_EXTRA_DETAILS = "ro_dist.api.worksheet.get_item_extra_details",
    GET_OTHER_ITEM_PRICE = "ro_dist.api.worksheet.get_other_item_price",
    ENABLE_PRICE_RULE = "ro_dist.api.worksheet.is_price_rule_enabled",
    GET_MOD_OF_PAYMENTS = "ro_dist.api.worksheet.get_mode_of_payments"
}

export enum BOM_ITEMS_METHODS {
    GET_LIST = "ro_dist.api.bom_item.get_list",
    GET = "ro_dist.api.bom_item.get",
    PROCESS_BOM_ITEM = "ro_dist.api.bom_item.process_bom_item",
    GET_WORK_ORDER_LIST = "ro_dist.api.bom_item.work_order_list"
}

export enum TAGS {
    ADD_TAGS = "ro_dist.api.tags.add_tags",
    GET_TAGS_LIST_FOR_DD = "ro_dist.api.tags.get_tags_list_for_dd",
    GET_TAGS_LIST_VIEW = "ro_dist.api.tags.get_tags_list_view",
    REMOVE_TAGS = "ro_dist.api.tags.remove_tag",
}

export enum ITEM_PRICE_UPDATE {
    GET_LIST = "ro_dist.api.update_item_price.get_list",
    GET = "ro_dist.api.update_item_price.get",
}


export enum SHADCN {
    GET_CHANGELOG = "shadcn.api.changelog.get_changelog_list"
}


export enum GLOBAL_SEARCH {
    GET_LIST = "ro_dist.api.search.get_global_search_list",
    GET_SERVICE_INV_SEARCH_RESULT = "ro_dist.api.search.get_service_inv_list",
    GET_INV_SEARCH_RESULT = "ro_dist.api.search.get_inv_list",
    GET_PAYMENT_ENTRY_SEARCH_RESULT = "ro_dist.api.search.get_payment_entry_list",
    GET_PURCHASE_INVOICE_SEARCH_RESULT = "ro_dist.api.search.get_purchase_inv_list",
    GET_PURCHASE_RECEIPT_SEARCH_RESULT = "ro_dist.api.search.get_purchase_receipts_list",
    GET_PURCHASE_ORDER_SEARCH_RESULT = "ro_dist.api.search.get_purchase_order_list",
    GET_SHIFT_SEARCH_RESULT = "ro_dist.api.search.get_shift_list",
    GET_ITEM_SEARCH_RESULT = "ro_dist.api.search.get_item_list",
    GET_VEHICLE_SEARCH_RESULT = "ro_dist.api.search.get_vehicle_list"
}

export enum ACCOUNT {
    GET_PARENT_ACCOUNTS_LIST_DD = "ro_dist.api.accounts.get_parent_accounts_list_dropdown",
    GET_ACCOUNT_CURRENCIES = "ro_dist.api.accounts.get_account_currencies",
    CREATE_ACCOUNT = "ro_dist.api.accounts.create_account",
    GET_ACCOUNT_LIST = "ro_dist.api.accounts.get_list",
    GET_ACCOUNT = "ro_dist.api.accounts.get_account",
    GET_ACCOUNT_TREE = "ro_dist.api.accounts.get_account_tree",
    GET_ACCOUNT_LIST_DD = "ro_dist.api.accounts.get_accounts_list_dd",
    MERGE_ACCOUNT = "erpnext.accounts.doctype.account.account.merge_account",
    UPDATE_ACCOUNT = "erpnext.accounts.doctype.account.account.update_account_number",
    CONVERT_ACCOUNT_TO_NON_GROUP = "ro_dist.api.accounts.convert_account_to_non_group",
    CONVERT_ACCOUNT_TO_GROUP = "ro_dist.api.accounts.convert_account_to_group",
}

export enum CREDIT_LIMIT_APPROVAL {
    GET_LIST = 'ro_dist.api.credit_limit_approval.get_list',
    GET = "ro_dist.api.credit_limit_approval.get",
    APPROVE = "ro_dist.api.credit_limit_approval.approve",
    REJECT = "ro_dist.api.credit_limit_approval.reject"
}

export enum CONNECTIONS {
    GET_CONNECTIONS = 'ro_dist.api.connections.get_connections'
}

export enum LEDGER {
    GET_ACCOUNTING_LEDGER = "ro_dist.api.ledger.get_accounting_ledger_table",
    GET_STOCK_LEDGER = "ro_dist.api.ledger.get_stock_ledger_table",
}

export enum MODE_OF_PAYMENT {
    GET_LIST = 'ro_dist.api.mode_of_payment.get_list',
    VIEW = 'ro_dist.api.mode_of_payment.get_mode_of_payment',
}

export enum ATTENDANCE {
    GET_ATTENDANCE_LIST = 'ro_dist.api.attendance.get_list',
    GET_ATTENDANCE_SHEET = 'ro_dist.api.attendance.get_attendance_sheet',
}

export enum SHIFT_PERIOD {
    GET_SHIFT_PERIOD_LIST = 'ro_dist.api.shift_period.get_shift_period_list',
}

export enum ASSETS {
    GET_ASSETS_LIST = 'ro_dist.api.assets.get_list',
    GET_ACCOUNT_LIST = "ro_dist.api.item_master.get_asset_account_list"
}

export enum BANK_TRANSACTION {
    GET_LIST = "ro_dist.api.bank_transaction.get_list"
}

export enum SALARY_COMPONENT {
    GET_LIST = "ro_dist.api.salary_component.get_list",
    GET = "ro_dist.api.salary_component.get",
    GET_ACCOUNTS_DD = "ro_dist.api.salary_component.get_accounts_dd"
}

export enum SALARY_STRUCTURE {
    GET_LIST = "ro_dist.api.salary_structure.get_list",
    GET = "ro_dist.api.salary_structure.get",
    GET_SALARY_COMPONENTS_DD = "ro_dist.api.salary_structure.get_salary_components_dd",
    GET_ASSIGNMENTS = "ro_dist.api.salary_structure.get_assignments",
}

export enum SALARY_STRUCTURE_ASSIGMENT {
    GET_LIST = "ro_dist.api.salary_structure_assigment.get_list",
    GET = "ro_dist.api.salary_structure_assigment.get",
    GET_PAYROLL_ACCOUNTS_DD = "ro_dist.api.salary_structure_assigment.get_payroll_payable_accounts_dd",
    GET_EMPLOYEE_LIST = "ro_dist.api.salary_structure_assigment.get_employee_list",
    CREATE_BULK_ASSIGMENT = "ro_dist.api.salary_structure_assigment.create_bulk_assignment",
}

export enum SALARY_PAYROLL_ENTRY {
    GET_LIST = "ro_dist.api.salary_payroll_entry.get_list",
    GET_EMPLOYEES = "ro_dist.api.salary_payroll_entry.get_employees",
    GET = "ro_dist.api.salary_payroll_entry.get",
    GET_SALARY_COMPONENTS_DD = "ro_dist.api.salary_structure.get_salary_components_dd",
    GET_PAYROLL_ACCOUNTS_DD = "ro_dist.api.salary_payroll_entry.get_payroll_accounts_dd",
    GET_EMPLOYEES_DD = "ro_dist.api.salary_payroll_entry.get_employees_dd",
    GET_START_DATE_AND_END_DATE = "hrms.payroll.doctype.payroll_entry.payroll_entry.get_start_end_dates",
    GET_END_DATE = "hrms.payroll.doctype.payroll_entry.payroll_entry.get_end_date",
    GET_SALARY_SLIPS = "ro_dist.api.salary_payroll_entry.get_salary_slips",
    SUBMIT_SALARY_SLIPS = "ro_dist.api.salary_payroll_entry.submit_salary_slips",
    CREATE_BANK_PAYMENT = "ro_dist.api.salary_payroll_entry.create_bank_payment",
    GET_JOURNAL_ENRIES = "ro_dist.api.salary_payroll_entry.get_journal_entries",
}

export enum SALARY_SLIP {
    GET_LIST = "ro_dist.api.salary_slip.get_list",
    GET_EMPLOYEES = "ro_dist.api.payroll_entry.get_employees",
    GET = "ro_dist.api.salary_slip.get_salary_slip"
}

export enum GENERAL_POS {
    GET_ITEM = "ro_dist.api.general_pos.get_item",
    CREATE = "ro_dist.api.general_pos.create_invoice"
}


export enum SUPPLIER_GROUP {
    GET_LIST = "ro_dist.api.supplier_group.get_list",
}


export enum CHEQUE_PAYMENTS {
    GET_LIST = "ro_dist.api.cheque_payment.get_list",
    GET = "ro_dist.api.cheque_payment.get",
}

export enum DELIVERY_NOTE {
    LIST = "ro_dist.api.delivery_note.get_list",
    GET = "ro_dist.api.delivery_note.get",
    GENERATE_SALES_INVOICE = "erpnext.stock.doctype.delivery_note.delivery_note.make_sales_invoice",
    GET_ITEM_AVAILABLE_WAREHOUSES = "ro_dist.api.delivery_note.get_item_available_warehouses"
}

export enum DEBIT_NOTE_CREATION {
    LIST = "ro_dist.api.debit_note_creation.get_list",
    GET = "ro_dist.api.debit_note_creation.get_debit_note_creation",
    GET_OUTSTANDING_INVOICES_FOR_SUPPLIERS = "ro_dist.api.debit_note_creation.get_outstanding_invoices_for_suppliers",
}

export enum CREDIT_NOTE_CREATION {
    LIST = "ro_dist.api.credit_note_creation.get_list",
    GET = "ro_dist.api.credit_note_creation.get_credit_note_creation",
    GET_OUTSTANDING_INVOICES_FOR_CUSTOMERS = "ro_dist.api.credit_note_creation.get_outstanding_invoices_for_customers",
}
