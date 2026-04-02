import { BankReconciliationPage } from "@/components/pages/bank-reconciliation/BankReconciliationPage";
import { BulkPaymentPage } from "@/components/pages/bulk-payment/BulkPaymentPage";
import ChangePasswordPage from "@/components/pages/change_password/ChangePasswordPage";
import CustomerListPage from "@/components/pages/customer/CustomerListPage.tsx";
import ViewCustomerPage from "@/components/pages/customer/ViewCustomerPage.tsx";
import EmployeeAdvanceListPage from "@/components/pages/employee-advance/EmployeeAdvanceListPage";
import ViewEmployeeAdvancePage from "@/components/pages/employee-advance/ViewEmployeeAdvancePage";
import EmployeeListPage from "@/components/pages/employee/EmployeeListPage";
import ViewEmployeePage from "@/components/pages/employee/ViewEmployeePage";
import InvoiceListPage from "@/components/pages/invoice/InvoiceListPage.tsx";
import NewInvoicePage from "@/components/pages/invoice/NewInvoicePage.tsx";
import ViewSalesInvoicePage from "@/components/pages/invoice/ViewSalesInvoicePage.tsx";
import ItemMasterListPage from "@/components/pages/item-master/ItemMasterListPage.tsx";
import NewItemMasterPage from "@/components/pages/item-master/NewItemMasterPage.tsx";
import ViewItemMasterPage from "@/components/pages/item-master/ViewItemMasterPage.tsx";
import { JournalEntryPage } from "@/components/pages/journal-entry/JournalEntryPage";
import LoginPage from "@/components/pages/login/LoginPage.tsx";
import NewPaymentEntryPage from "@/components/pages/payment-entry/NewPaymentEntryPage.tsx";
import PaymentEntryListPage from "@/components/pages/payment-entry/PaymentEntryListPage.tsx";
import ViewPaymentEntryPage from "@/components/pages/payment-entry/ViewPaymentEntryPage.tsx";
import { PaymentReconciliation } from "@/components/pages/payment-reconciliation/PaymentReconciliation";
import NewPaymentVoucherPage from "@/components/pages/payment-voucher/NewPaymentVoucherPage";
import PaymentVoucherListPage from "@/components/pages/payment-voucher/PaymentVoucherListPage";
import ViewPaymentVoucherPage from "@/components/pages/payment-voucher/ViewPaymentVoucherPage";
import CreateNewPettyCashPage from "@/components/pages/petty-cash/CreateNewPettyCashPage.tsx";
import PettyCashListPage from "@/components/pages/petty-cash/PettyCashListPage.tsx";
import PettyCashViewPage from "@/components/pages/petty-cash/PettyCashViewPage.tsx";
import NewPriceListPage from "@/components/pages/price-list/NewPriceListPage.tsx";
import PriceListPage from "@/components/pages/price-list/PriceListPage.tsx";
import ViewPriceListPage from "@/components/pages/price-list/ViewPriceListPage.tsx";
import PrintTemplateListPage from "@/components/pages/print-tmplates/PrintTemplateListPage";
import NewPurchaseInvoicePage from "@/components/pages/purchase-invoice/NewPurchaseInvoicePage.tsx";
import PurchaseInvoiceListPage from "@/components/pages/purchase-invoice/PurchaseInvoiceListPage.tsx";
import ViewPurchaseInvoicePage from "@/components/pages/purchase-invoice/ViewPurchaseInvoicePage.tsx";
import NewPurchaseOrderPage from "@/components/pages/purchase-order/NewPurchaseOrderPage.tsx";
import PurchaseOrderListPage from "@/components/pages/purchase-order/PurchaseOrderListPage.tsx";
import ViewPurchaseOrderPage from "@/components/pages/purchase-order/ViewPurchaseOrderPage.tsx";
import NewPurchaseReceiptPage from "@/components/pages/purchase-receipt/NewPurchaseReceiptPage.tsx";
import PurchaseReceiptListPage from "@/components/pages/purchase-receipt/PurchaseReceiptListPage.tsx";
import ViewPurchaseReceiptPage from "@/components/pages/purchase-receipt/ViewPurchaseReceiptPage.tsx";
import { AccountPayable } from "@/components/pages/report/AccountPayable";
import { AccountReceivable } from "@/components/pages/report/AccountReceivable";
import AccountsReceivableReportPage from "@/components/pages/report/AccountsReceivableReportPage";
import AccountsReceivableSummaryReportPage from "@/components/pages/report/AccountsReceivableSummaryReportPage";
import { BalanceSheet } from "@/components/pages/report/BalanceSheet";
import { CustomerLedgerSummary } from "@/components/pages/report/CustomerLedgerSummary";
import { GeneralLedger } from "@/components/pages/report/GeneralLedger";
import { ItemWiseSalesRegister } from "@/components/pages/report/ItemWiseSalesRegister";
import { PnLStatement } from "@/components/pages/report/PnLStatement";
import ReportPage from "@/components/pages/report/ReportPage";
import { SalesAnalytics } from "@/components/pages/report/SalesAnalytics";
import { SalesInvoiceTrends } from "@/components/pages/report/SalesInvoiceTrends";
import { SupplierLedgerSummary } from "@/components/pages/report/SupplierLedgerSummary";
import COOPReportPage from "@/components/pages/report/coop-reports/COOPReportPage";
import ViewCOOPReportPage from "@/components/pages/report/coop-reports/ViewCOOPReportPage";

import COOPReportV2PageV2 from "@/components/pages/report/coop-reports_v2/COOPReportPage";
import ViewCOOPReportV2Page from "@/components/pages/report/coop-reports_v2/ViewCOOPReportPage";

import COOPReportV3Page from "@/components/pages/report/coop-report-v3/COOPReportPage";
import ViewCOOPReportV3Page from "@/components/pages/report/coop-report-v3/ViewCOOPReportPage";

import ChangelogPage from "@/components/common/authenticated-page/components/ChangelogPage";
import ItemPriceListPage from "@/components/pages/Item-price-update/ItemPriceListPage";
import NewItemPriceUpdatePage from "@/components/pages/Item-price-update/NewItemPriceUpdatePage";
import ViewItemPriceUpdatePage from "@/components/pages/Item-price-update/ViewItemPriceUpdatePage";
import AccountTree from "@/components/pages/accounts/AccountTree";
import ViewAccountsPage from "@/components/pages/accounts/ViewAccountsPage";
import AssetsListPage from "@/components/pages/assets/AssetsListPage";
import ViewAssetPage from "@/components/pages/assets/ViewAssetPage";
import AttendanceList from "@/components/pages/attendance-sheet/AttendanceList";
import ViewAttendancePage from "@/components/pages/attendance-sheet/view-attendance-page/ViewAttendancePage";
import ListBankEntriesPage from "@/components/pages/bank-entries/ListBankEntriesPage";
import ViewBankEntriesPage from "@/components/pages/bank-entries/ViewBankEntriesPage";
import BankTransactionListPage from "@/components/pages/bank-transactions/BankTransactionListPage";
import ViewBankTransactionPage from "@/components/pages/bank-transactions/view-bank-transaction-page/ViewBankTransactionPage";
import BomItemListPage from "@/components/pages/bom-item/bom-item-list-page/BomItemListPage";
import ViewBomItemPage from "@/components/pages/bom-item/view-bom-item-page/ViewBomItemPage";
import ChequePaymentListPage from "@/components/pages/cheque-payments/ChequePaymentListPage";
import ChequePaymentViewPage from "@/components/pages/cheque-payments/ChequePaymentViewPage";
import CreditLimitApprovalsListPage from "@/components/pages/credit-limit-approvals/CreditLimitApprovalsListPage";
import ViewCreditLimitApprovalPage from "@/components/pages/credit-limit-approvals/ViewCreditLimitApprovalPage";
import CreditLimitApproveViaEmail from "@/components/pages/credit-limit-approve-via-email/CreditLimitApproveViaEmail";
import CreditNoteCreationList from "@/components/pages/credit-note-creation/credit-note-creation-list";
import CreditNoteCreation from "@/components/pages/credit-note-creation/new-credit-note-creation";
import ViewCreditNoteCreation from "@/components/pages/credit-note-creation/view-credit-note-creation";
import CustomerGroupListPage from "@/components/pages/customer-group/CustomerGroupListPage";
import DashboardPage from "@/components/pages/dashboard/DashboardPage";
import DebitNoteCreationList from "@/components/pages/debit-note-creation/debit-note-creation-list";
import NewDebitNoteCreation from "@/components/pages/debit-note-creation/new-debit-note-creation";
import ViewDebitNoteCreation from "@/components/pages/debit-note-creation/view-debit-note-creation";
import DeliveryNoteListPage from "@/components/pages/delivery-note/DeliveryNoteListPage";
import DeliveryNoteViewPage from "@/components/pages/delivery-note/delivery-note-view/DeliveryNoteViewPage";
import NewDeliveryNotePage from "@/components/pages/delivery-note/new-delivery-note/NewDeliveryNotePage";
import FuelStockBalanceReport from "@/components/pages/fuel-stock-balance/FuelStockBalanceReport";
import GeneralPosPage from "@/components/pages/general-pos/GeneralPosPage";
import ViewGLDeterminationPage from "@/components/pages/gl-determination/ViewGLDeterminationPage";
import GlobalSearch from "@/components/pages/global-search/GlobalSearch";
import ItemGroupsListPage from "@/components/pages/item-groups/ItemGroupsListPage";
import NewItemGroupPage from "@/components/pages/item-groups/NewItemGroupPage";
import ViewItemGroupPage from "@/components/pages/item-groups/ViewItemGroupPage";
import ViewItemPricePage from "@/components/pages/item-price/ViewItemPricePage";
import JournalEntryListPage from "@/components/pages/journal-entry-v2/JournalEntryListPage";
import NewJournalEntryPage from "@/components/pages/journal-entry-v2/NewJournalEntryPage";
import ViewJournalEntry from "@/components/pages/journal-entry-v2/ViewJournalEntry";
import ViewJournalEntryPage from "@/components/pages/journal-entry/components/ViewJournalEntryPage";
import ModeOfPaymentListPage from "@/components/pages/mode-of-payment/ModeOfPaymentListPage";
import ViewModeofPaymentPage from "@/components/pages/mode-of-payment/ViewModeofPaymentPage";
import OrganizationSectionPage from "@/components/pages/organization-section/OrganizationSectionPage";
import PayrollEntryListPage from "@/components/pages/payroll-entry/PayrollEntryListPage";
import NewPayrollEntryPage from "@/components/pages/payroll-entry/new-payroll-entry/NewPayrollEntryPage";
import ViewPayrollEntryPage from "@/components/pages/payroll-entry/view-payroll-entry/ViewPayrollEntryPage";
import PricingRuleListPage from "@/components/pages/pricing-rule/PricingRuleListPage";
import NewPricingRulePage from "@/components/pages/pricing-rule/new-pricing-rule-page/NewPricingRulePage";
import ViewPricingRulePage from "@/components/pages/pricing-rule/view-pricing-rule-page/ViewPricingRulePage";
import NewPurchaseInvoiceReturnPage from "@/components/pages/purchase-invoice-return/NewPurchaseInvoiceReturnPage";
import PurchaseInvoiceReturnListPage from "@/components/pages/purchase-invoice-return/PurchaseInvoiceReturnListPage";
import ViewPurchaseInvoiceReturnPage from "@/components/pages/purchase-invoice-return/ViewPurchaseInvoiceReturnPage";
import CustomerReceivableBalance from "@/components/pages/report/CustomerReceivableBalance";
import { FrappeQueryReport } from "@/components/pages/report/FrappeQueryReport";
import { PaymentEntryReport } from "@/components/pages/report/PaymentEntryReport";
import TrialBalanceReport from "@/components/pages/report/TrialBalanceReport";
import { VatDetailReport } from "@/components/pages/report/VatDetailReport";
import AttendanceReport from "@/components/pages/report/attendance-report/AttendanceReport";
import { CurrentAssetsReportPage } from "@/components/pages/report/current-assets/CurrentAssetReportPage";
import DaySummaryDashboard from "@/components/pages/report/day-summary-dashboard/DaySummaryDashboard";
import { ModeofPaymentReport } from "@/components/pages/report/mode-of-payment-report/ModeofPaymentReport";
import { SalesRepCollectionReport } from "@/components/pages/report/sales-rep-collection-report/SalesRepCollectionReport";
import StockBalanceReport from "@/components/pages/report/stock-balance/StockBalanceReport.tsx";
import StockLedgerEntryReport from "@/components/pages/report/stock-ledger-entry/StockLedgerEntryReport.tsx";
import StockLedgerReport from "@/components/pages/report/stock-ledger/StockLedgerReport.tsx";
import StockReport from "@/components/pages/report/stock-report/StockReport.tsx";
import StockSummaryReport from "@/components/pages/report/stock_summary/StockSummaryReport.tsx";
import NewSalaryComponentPage from "@/components/pages/salary-component/NewSalaryComponentPage";
import SalaryComponentListPage from "@/components/pages/salary-component/SalaryComponentListPage";
import ViewSalaryComponentPage from "@/components/pages/salary-component/ViewSalaryComponentPage";
import SalarySlipListPage from "@/components/pages/salary-slip/SalarySlipListPage";
import ViewSalarySlipPage from "@/components/pages/salary-slip/view-salary-slip/ViewSalarySlipPage";
import SalStructAssignmentListPage from "@/components/pages/salary-structure-assignment/SalStructAssignmentListPage";
import ViewSalStructAssignmentPage from "@/components/pages/salary-structure-assignment/ViewSalStructAssignmentPage";
import NewSalaryStructureAssignmentPage from "@/components/pages/salary-structure-assignment/bulk-salary-structure-assignment";
import SalaryStructureListPage from "@/components/pages/salary-structure/SalaryStructureListPage";
import NewSalaryStructurePage from "@/components/pages/salary-structure/new-salary-structure/NewSalaryStructurePage";
import ViewSalaryStructurePage from "@/components/pages/salary-structure/view-salary-structure/ViewSalaryStructurePage";
import InvoiceReturnListPage from "@/components/pages/sales-invoice-return/InvoiceReturnListPage";
import NewSalesInvoiceReturnPage from "@/components/pages/sales-invoice-return/NewSalesInvoiceReturnPage";
import ViewSalesInvoiceReturnPage from "@/components/pages/sales-invoice-return/ViewSalesInvoiceReturnPage";
import NewSalesOrderPage from "@/components/pages/sales-order/NewSalesOrderPage.tsx";
import SalesOrderListPage from "@/components/pages/sales-order/SalesOrderListPage.tsx";
import ViewSalesOrderPage from "@/components/pages/sales-order/ViewSalesOrderPage.tsx";
import Samples from "@/components/pages/samples/Samples.tsx";
import NewServiceInvoicePage from "@/components/pages/service-invoice/NewServiceInvoicePage.tsx";
import ServiceInvoiceListPage from "@/components/pages/service-invoice/ServiceInvoiceListPage.tsx";
import ViewServiceInvoicePage from "@/components/pages/service-invoice/ViewServiceInvoicePage.tsx";
import SettingsPage from "@/components/pages/settings/SettingsPage";
import PrintTemplatesFraction from "@/components/pages/settings/components/PrintTemplatesFraction";
import ShiftPeriodListPage from "@/components/pages/shift-period/ShiftPeriodListPage";
import ViewShiftPeriodPage from "@/components/pages/shift-period/ViewShiftPeriodPage";
import WorksheetListPage from "@/components/pages/shift-worksheet/WorksheetListPage";
import NewWorksheet from "@/components/pages/shift-worksheet/new-worksheet/NewWorksheet";
import ViewWorksheet from "@/components/pages/shift-worksheet/view-worksheet/ViewWorksheet";
import StockReconciliationListPage from "@/components/pages/stock-reconciliation/StockReconciliationListPage.tsx";
import ViewStockReconciliationPage from "@/components/pages/stock-reconciliation/ViewStockReconciliationPage.tsx";
import NewStockReconciliationPage from "@/components/pages/stock-reconciliation/new-stock-reconciliation/NewStockReconciliationPage.tsx";
import NewStockTransferPage from "@/components/pages/stock-transfer/NewStockTransferPage.tsx";
import StockTransferListPage from "@/components/pages/stock-transfer/StockTransferListPage.tsx";
import ViewStockTransfer from "@/components/pages/stock-transfer/ViewStockTransfer.tsx";
import SupplierGroupListPage from "@/components/pages/supplier-group/SupplierGroupListPage";
import { SupplierPaymentPage } from "@/components/pages/supplier-payment/SupplierPaymentPage";
import NewSupplierPage from "@/components/pages/supplier/NewSupplierPage.tsx";
import SupplierListPage from "@/components/pages/supplier/SupplierListPage.tsx";
import ViewSupplierPage from "@/components/pages/supplier/ViewSupplierPage.tsx";
import { TablePage } from "@/components/pages/table/TablePage";
import ListUomPage from "@/components/pages/uom/ListUomPage";
import ViewUomPage from "@/components/pages/uom/ViewUomPage";
import { VehicleListPage } from "@/components/pages/vehicle/VehicleListPage";
import { VehicleViewPage } from "@/components/pages/vehicle/VehicleViewPage";
import ViewWarehousePage from "@/components/pages/warehouse/ViewWarehousePage.tsx";
import WarehouseListPage from "@/components/pages/warehouse/WarehouseListPage.tsx";
import { useLocalStorage } from "@uidotdev/usehooks";
import { get } from "lodash";
import { useEffect } from "react";
import { useNavigate, useRoutes } from "react-router-dom";
import { ExternalLayout, InternalLayout } from "../components/layouts";

const RouterConfigs = () => {
    const [storeValue] = useLocalStorage('organization_details', '')
    const navigate = useNavigate();

    useEffect(() => {
        if (import.meta.env.PROD) {
            if (!get(storeValue, 'url') || !get(storeValue, 'code') || !get(storeValue, 'title')) {
                navigate('/')
            }
        }
    }, [JSON.stringify(storeValue)])

    const element = useRoutes([
        {
            path: "/",
            element: <ExternalLayout />,
            children: [
                {
                    index: true,
                    element: <OrganizationSectionPage />
                },
                {
                    path: "/login",
                    element: <LoginPage />
                },
                {
                    path: "change-password/:key",
                    element: <ChangePasswordPage />
                },
                {
                    path: "credit-limit-approve/:key",
                    element: <CreditLimitApproveViaEmail />
                }
            ]
        },
        {
            path: "/app",
            element: <InternalLayout />,
            children: [
                { index: true, element: <DashboardPage /> },
                { path: 'table', element: <TablePage /> },

                { path: 'global-search/:id', element: <GlobalSearch /> },

                { path: 'stock-reconciliation', element: <StockReconciliationListPage /> },
                { path: 'stock-reconciliation/:id', element: <ViewStockReconciliationPage /> },
                { path: 'stock-reconciliation/new', element: <NewStockReconciliationPage /> },

                { path: 'warehouse', element: <WarehouseListPage /> },
                { path: 'warehouse/:id', element: <ViewWarehousePage /> },

                { path: 'price-list', element: <PriceListPage /> },
                { path: 'price-list/:id', element: <ViewPriceListPage /> },
                { path: 'price-list/new', element: <NewPriceListPage /> },

                { path: 'general-pos', element: <GeneralPosPage /> },

                { path: 'payment-entry', element: <PaymentEntryListPage /> },
                { path: 'bulk-payment', element: <BulkPaymentPage /> },
                { path: 'supplier-payment', element: <SupplierPaymentPage /> },
                { path: 'payment-reconciliation', element: <PaymentReconciliation /> },
                { path: 'bank-reconciliation', element: <BankReconciliationPage /> },
                { path: 'payment-entry/:id', element: <ViewPaymentEntryPage /> },
                { path: 'payment-entry/new', element: <NewPaymentEntryPage /> },
                { path: 'journal-entry', element: <JournalEntryPage /> },

                { path: 'customer-group', element: <CustomerGroupListPage /> },

                { path: 'customer', element: <CustomerListPage /> },
                { path: 'customer/:id', element: <ViewCustomerPage /> },

                { path: 'invoice', element: <InvoiceListPage /> },
                { path: 'invoice/:id', element: <ViewSalesInvoicePage /> },
                { path: 'invoice/new', element: <NewInvoicePage /> },

                { path: 'invoice-return', element: <InvoiceReturnListPage /> },
                { path: 'invoice-return/:id', element: <ViewSalesInvoiceReturnPage /> },
                { path: 'invoice-return/new', element: <NewSalesInvoiceReturnPage /> },

                { path: 'service-invoice', element: <ServiceInvoiceListPage /> },
                { path: 'service-invoice/:id', element: <ViewServiceInvoicePage /> },
                { path: 'service-invoice/new', element: <NewServiceInvoicePage /> },

                { path: 'payment-voucher', element: <PaymentVoucherListPage /> },
                { path: 'payment-voucher/:id', element: <ViewPaymentVoucherPage /> },
                { path: 'payment-voucher/new', element: <NewPaymentVoucherPage /> },

                { path: 'stock-transfer', element: <StockTransferListPage /> },
                { path: 'stock-transfer/new', element: <NewStockTransferPage /> },
                { path: 'stock-transfer/:id', element: <ViewStockTransfer /> },

                { path: 'sales-order', element: <SalesOrderListPage /> },
                { path: 'sales-order/:id', element: <ViewSalesOrderPage /> },
                { path: 'sales-order/new', element: <NewSalesOrderPage /> },

                { path: 'vehicle', element: <VehicleListPage /> },
                { path: 'vehicle/:id', element: <VehicleViewPage /> },

                { path: 'supplier-group', element: <SupplierGroupListPage /> },

                { path: 'supplier', element: <SupplierListPage /> },
                { path: 'supplier/:id', element: <ViewSupplierPage /> },
                { path: 'supplier/new', element: <NewSupplierPage /> },

                { path: 'item-master', element: <ItemMasterListPage /> },
                { path: 'item-master/new', element: <NewItemMasterPage /> },
                { path: 'item-master/*', element: <ViewItemMasterPage /> },

                { path: 'uom', element: <ListUomPage /> },
                { path: 'uom/:id', element: <ViewUomPage /> },

                { path: 'bom-items', element: <BomItemListPage /> },
                { path: 'bom-items/:id', element: <ViewBomItemPage /> },

                { path: 'item-group', element: <ItemGroupsListPage /> },
                { path: 'item-group/:id', element: <ViewItemGroupPage /> },
                { path: 'item-group/new', element: <NewItemGroupPage /> },

                { path: 'fuel-stock-balance', element: <FuelStockBalanceReport /> },

                { path: 'purchase-order', element: <PurchaseOrderListPage /> },
                { path: 'purchase-order/:id', element: <ViewPurchaseOrderPage /> },
                { path: 'purchase-order/new', element: <NewPurchaseOrderPage /> },

                { path: 'purchase-invoice', element: <PurchaseInvoiceListPage /> },
                { path: 'purchase-invoice/:id', element: <ViewPurchaseInvoicePage /> },
                { path: 'purchase-invoice/new', element: <NewPurchaseInvoicePage /> },

                { path: 'purchase-invoice-return', element: <PurchaseInvoiceReturnListPage /> },
                { path: 'purchase-invoice-return/:id', element: <ViewPurchaseInvoiceReturnPage /> },
                { path: 'purchase-invoice-return/new', element: <NewPurchaseInvoiceReturnPage /> },

                { path: 'purchase-receipt', element: <PurchaseReceiptListPage /> },
                { path: 'purchase-receipt/:id', element: <ViewPurchaseReceiptPage /> },
                { path: 'purchase-receipt/new', element: <NewPurchaseReceiptPage /> },

                { path: 'petty-cash', element: <PettyCashListPage /> },
                { path: 'petty-cash/:id', element: <PettyCashViewPage /> },
                { path: 'petty-cash/new', element: <CreateNewPettyCashPage /> },

                { path: 'report', element: <ReportPage /> },

                { path: 'report/current-assets', element: <CurrentAssetsReportPage /> },

                { path: 'report/coop-report/:report_type/:id', element: <ViewCOOPReportPage /> },
                { path: 'report/coop-report/:report_type', element: <COOPReportPage /> },

                { path: 'report/coop-report-v2/:report_type/:id', element: <ViewCOOPReportV2Page /> },
                { path: 'report/coop-report-v2/:report_type', element: <COOPReportV2PageV2 /> },

                { path: 'report/coop-report-v3/:report_type/:id', element: <ViewCOOPReportV3Page /> },
                { path: 'report/coop-report-v3/:report_type', element: <COOPReportV3Page /> },

                { path: 'report/stock/stock-ledger', element: <StockLedgerReport /> },
                { path: 'report/stock/stock-balance', element: <StockBalanceReport /> },
                { path: 'report/stock/stock-summary', element: <StockSummaryReport /> },
                { path: 'report/stock/stock-ledger-entry', element: <StockLedgerEntryReport /> },
                { path: 'report/stock/stock-report', element: <StockReport /> },


                { path: 'report/pnl', element: <PnLStatement /> },
                { path: 'report/balance-sheet', element: <BalanceSheet /> },
                { path: 'report/accounts-receivable-v2', element: <AccountReceivable /> },
                { path: 'report/accounts-payable-v2', element: <AccountPayable /> },
                { path: 'report/sales-invoice-trends', element: <SalesInvoiceTrends /> },
                { path: 'report/sales-rep-collection', element: <SalesRepCollectionReport /> },

                { path: 'report/general-ledger', element: <GeneralLedger /> },
                { path: 'report/general', element: <FrappeQueryReport /> },
                { path: 'report/customer-ledger-summary', element: <CustomerLedgerSummary /> },
                { path: 'report/supplier-ledger-summary', element: <SupplierLedgerSummary /> },

                { path: 'report/item-wise-sales-register', element: <ItemWiseSalesRegister /> },
                { path: 'report/vat-detail-report', element: <VatDetailReport /> },
                { path: 'report/payment-entries-report', element: <PaymentEntryReport /> },

                { path: 'report/accounts-receivable/full-accounts-receivable', element: <AccountsReceivableReportPage /> },
                { path: 'report/accounts-receivable/accounts-receivable-summary', element: <AccountsReceivableSummaryReportPage /> },

                { path: 'report/day-summary-dashboard', element: <DaySummaryDashboard /> },
                { path: 'report/customer-receivable-balance-report', element: <CustomerReceivableBalance /> },

                { path: 'report/sales/sales-analitics', element: <SalesAnalytics /> },
                { path: 'report/attendance-report', element: <AttendanceReport /> },

                { path: 'report/mode-of-payment-report', element: <ModeofPaymentReport /> },
                { path: 'report/trial-balance-report', element: <TrialBalanceReport /> },

                { path: 'print-templates', element: <PrintTemplateListPage /> },

                { path: "samples", element: <Samples /> },
                {
                    path: 'settings',
                    element: <SettingsPage />,
                    children: [
                        { index: true, element: <PrintTemplatesFraction /> },
                    ]
                },

                { path: 'employee', element: <EmployeeListPage /> },
                { path: 'employee/:id', element: <ViewEmployeePage /> },

                { path: 'employee-advance', element: <EmployeeAdvanceListPage /> },
                { path: 'employee-advance/:id', element: <ViewEmployeeAdvancePage /> },

                { path: 'pricing-rule', element: <PricingRuleListPage /> },
                { path: 'pricing-rule/:id', element: <ViewPricingRulePage /> },
                { path: 'pricing-rule/new', element: <NewPricingRulePage /> },

                { path: 'update-item-price/new', element: <NewItemPriceUpdatePage /> },
                { path: 'update-item-price', element: <ItemPriceListPage /> },
                { path: 'update-item-price/:id', element: <ViewItemPriceUpdatePage /> },

                { path: 'bank-entries', element: <ListBankEntriesPage /> },
                { path: 'bank-entries/:id', element: <ViewBankEntriesPage /> },

                { path: 'journal-entry/:id', element: <ViewJournalEntryPage /> },

                { path: 'item-price/:id', element: <ViewItemPricePage /> },

                { path: "shift-worksheet/new", element: <NewWorksheet /> },
                { path: "shift-worksheet/:id", element: <ViewWorksheet /> },
                { path: "shift-worksheet", element: <WorksheetListPage /> },
                { path: "changelog", element: <ChangelogPage /> },

                { path: 'accounts', element: <AccountTree /> },
                { path: 'accounts/:id', element: <ViewAccountsPage /> },

                { path: 'credit-limit-approvals', element: <CreditLimitApprovalsListPage /> },
                { path: 'credit-limit-approvals/:id', element: <ViewCreditLimitApprovalPage /> },

                { path: 'gl-determination/:id', element: <ViewGLDeterminationPage /> },

                { path: 'mode-of-payments', element: <ModeOfPaymentListPage /> },
                { path: 'mode-of-payments/:id', element: <ViewModeofPaymentPage /> },

                { path: 'journal-entries', element: <JournalEntryListPage /> },
                { path: 'journal-entries/new', element: <NewJournalEntryPage /> },
                { path: 'journal-entries/:id', element: <ViewJournalEntry /> },

                { path: 'attendance-sheet', element: <AttendanceList /> },
                { path: 'attendance-sheet/:id', element: <ViewAttendancePage /> },

                { path: 'shift-period', element: <ShiftPeriodListPage /> },
                { path: 'shift-period/:id', element: <ViewShiftPeriodPage /> },

                { path: 'asset', element: <AssetsListPage /> },
                { path: 'asset/:id', element: <ViewAssetPage /> },

                { path: 'bank-transaction', element: <BankTransactionListPage /> },
                { path: 'bank-transaction/:id', element: <ViewBankTransactionPage /> },

                { path: 'salary-component', element: <SalaryComponentListPage /> },
                { path: 'salary-component/new', element: <NewSalaryComponentPage /> },
                { path: 'salary-component/:id', element: <ViewSalaryComponentPage /> },

                { path: 'salary-structure', element: <SalaryStructureListPage /> },
                { path: 'salary-structure/new', element: <NewSalaryStructurePage /> },
                { path: 'salary-structure/:id', element: <ViewSalaryStructurePage /> },

                { path: 'salary-structure-assignment', element: <SalStructAssignmentListPage /> },
                { path: 'salary-structure-assignment/new', element: <NewSalaryStructureAssignmentPage /> },
                { path: 'salary-structure-assignment/:id', element: <ViewSalStructAssignmentPage /> },

                { path: 'salary-payroll-entry', element: <PayrollEntryListPage /> },
                { path: 'salary-payroll-entry/new', element: <NewPayrollEntryPage /> },
                { path: 'salary-payroll-entry/:id', element: <ViewPayrollEntryPage /> },

                { path: 'salary-slip', element: <SalarySlipListPage /> },
                { path: 'salary-slip/view', element: <ViewSalarySlipPage /> },

                { path: 'delivery-note', element: <DeliveryNoteListPage /> },
                { path: 'delivery-note/:id', element: <DeliveryNoteViewPage /> },
                { path: 'delivery-note/new', element: <NewDeliveryNotePage /> },

                { path: 'cheque-payments', element: <ChequePaymentListPage /> },
                { path: 'cheque-payments/:id', element: <ChequePaymentViewPage /> },
                {
                    path: 'debit-note-creation',
                    children: [
                        { index: true, element: <DebitNoteCreationList /> },
                        {
                            path: 'new',
                            element: <NewDebitNoteCreation />
                        },
                        {
                            path: ':id',
                            element: <ViewDebitNoteCreation />
                        }
                    ]
                },
                {
                    path: 'credit-note-creation',
                    children: [
                        { index: true, element: <CreditNoteCreationList /> },
                        {
                            path: 'new',
                            element: <CreditNoteCreation />
                        },
                        {
                            path: ':id',
                            element: <ViewCreditNoteCreation />
                        }
                    ]
                }


            ],
        },
        { path: "*", element: <h1>page not found</h1> },
    ]);

    return element;
};

export default RouterConfigs;
