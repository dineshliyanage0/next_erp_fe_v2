import { LinkCard } from "@/components/common/link-card/LinkCard";
import { LinkCardLine } from "@/components/common/link-card/LinkCardLine";
import PageHeader from "@/components/common/page-header/PageHeader";
import { REPORTS } from "@/consts/methods.consts";
import { REPORT_TAGS } from "@/consts/tag.consts";
import { useFrappeGetCall } from "frappe-react-hooks";
import { Loader } from "lucide-react";

const ReportPage = () => {
    const { data, isLoading } = useFrappeGetCall(REPORTS.GET_REPORT_SETTINGS, {}, REPORT_TAGS.GET_REPORT_SETTINGS)

    if (isLoading) {
        return (
            <>
                <PageHeader title={'Reports'} subtitle="Fuel Station Management" />

                <div className="h-[80vh] w-full flex justify-center items-center">
                    <Loader className="animate-spin duration-1000" />
                </div>
            </>
        )
    }

    return (
        <>
            <PageHeader title={'Reports'} subtitle="Fuel Station Management" />

            <div className="grid grid-cols-4 gap-3">


                <LinkCard title="Stock Reports">
                    <LinkCardLine title="Stock Ledger" to="/app/report/stock/stock-ledger" />
                    <LinkCardLine title="Stock Balance" to="/app/report/stock/stock-balance" />
                    <LinkCardLine title="Stock Summary" to="/app/report/stock/stock-summary" />
                    <LinkCardLine title="Warehouse Wise Item Balance Age and Value" to="/app/report/stock/stock-ledger-entry" />
                    <LinkCardLine title="Stock Analytics" to="/app/report/general?title=Stock Analytics&subtitle=Stock Reports&report=Stock Analytics" />
                    <LinkCardLine title="Item Prices" to="/app/report/general?title=Item Prices&subtitle=Stock Reports&report=Item Prices" />
                    <LinkCardLine title="Itemwise Recommended Reorder Level" to="/app/report/general?title=Itemwise Recommended Reorder Level&subtitle=Stock Reports&report=Itemwise Recommended Reorder Level" />

                </LinkCard>

                <LinkCard title="Sales Reports">
                    <LinkCardLine title="Sales Analytics" to="/app/report/sales/sales-analitics" />
                    <LinkCardLine title="Item-wise Sales Register" to="/app/report/item-wise-sales-register" />
                    <LinkCardLine title="Sales Invoice Trends" to="/app/report/general?title=Sales Invoice Trends&subtitle=Sales Reports&report=Sales Invoice Trends" />
                    <LinkCardLine title="Customer Receivable Balance Report" to="/app/report/customer-receivable-balance-report" />
                </LinkCard>

                <LinkCard title="Accounts">
                    <LinkCardLine title="Current Assets" to="/app/report/current-assets" />
                    <LinkCardLine title="Profit and Loss Statement" to="/app/report/pnl" />
                    <LinkCardLine title="Balance Sheet" to="/app/report/balance-sheet" />
                    <LinkCardLine title="Account Receivable" to="/app/report/accounts-receivable-v2" />
                    <LinkCardLine title="Account Payable" to="/app/report/accounts-payable-v2" />
                    <LinkCardLine title="Sales Invoice Trends" to="/app/report/sales-invoice-trends" />
                    <LinkCardLine title="Trial Balance Report" to="/app/report/trial-balance-report" />
                    <LinkCardLine title="Sales Rep Collection Report" to="/app/report/sales-rep-collection" />

                </LinkCard>

                <LinkCard title="Ledgers">
                    <LinkCardLine title="General Ledger" to="/app/report/general-ledger" />
                    <LinkCardLine title="Customer Ledger Summary" to="/app/report/customer-ledger-summary" />
                    <LinkCardLine title="Supplier Ledger Summary" to="/app/report/supplier-ledger-summary" />
                </LinkCard>

                <LinkCard title="Financial Statements">
                    <LinkCardLine title="Employee Advance Report" to="/app/report/general?title=Trial Balance&subtitle=Financial Statements&report=Trial Balance" />
                    <LinkCardLine title="Cash Flow Statement" to="/app/report/general?title=Cash Flow&subtitle=Financial Statements&report=Cash Flow" />
                </LinkCard>

                <LinkCard title="Purchasing Reports">
                    <LinkCardLine title="Item-wise Purchase History" to="/app/report/general?title=Item-wise Purchase History&subtitle=Purchasing Reports&report=Item-wise Purchase History" />
                    <LinkCardLine title="Purchase Receipt Trends" to="/app/report/general?title=Purchase Receipt Trends&subtitle=Purchasing Reports&report=Purchase Receipt Trends" />
                    <LinkCardLine title="Purchase Invoice Trends" to="/app/report/general?title=Purchase Invoice Trends&subtitle=Purchasing Reports&report=Purchase Invoice Trends" />
                    <LinkCardLine title="Purchase Analytics" to="/app/report/general?title=Purchase Analytics&subtitle=Purchasing Reports&report=Purchase Analytics" />
                    <LinkCardLine title="Purchase Order Analysis" to="/app/report/general?title=Purchase Analytics&subtitle=Purchase Order Analysis&report=Purchase Order Analysis" />
                    <LinkCardLine title="Supplier-Wise Sales Analytics" to="/app/report/general?title=Purchase Analytics&subtitle=Supplier-Wise Sales Analytics&report=Supplier-Wise Sales Analytics" />
                    <LinkCardLine title="Purchase Order Trends" to="/app/report/general?title=Purchase Analytics&subtitle=Purchase Order Trends&report=Purchase Order Trends" />
                    <LinkCardLine title="Procurement Tracker" to="/app/report/general?title=Purchase Analytics&subtitle=Procurement Tracker&report=Procurement Tracker" />
                </LinkCard>

                <LinkCard title="Profitability">
                    {/* <LinkCardLine title="Gross Profit" to="/app/report/general?title=Gross Profit&subtitle=Profitability&report=Gross Profit" /> */}
                    <LinkCardLine title="Profitability Analysis" to="/app/report/general?title=Profitability Analysis&subtitle=Profitability&report=Profitability Analysis" />
                    <LinkCardLine title="Sales Invoice Trends" to="/app/report/general?title=Sales Invoice Trends&subtitle=Profitability&report=Sales Invoice Trends" />
                    <LinkCardLine title="Purchase Invoice Trends" to="/app/report/general?title=Purchase Invoice Trends&subtitle=Profitability&report=Purchase Invoice Trends" />
                </LinkCard>

                <LinkCard title="Other Financial Reports">
                    <LinkCardLine title="Customer Credit Balance" to="/app/report/general?title=Customer Credit Balance&subtitle=Other Financial Reports&report=Customer Credit Balance" />
                    <LinkCardLine title="Trial Balance for Party" to="/app/report/general?title=Trial Balance for Party&subtitle=Other Financial Reports&report=Trial Balance for Party" />
                    <LinkCardLine title="Vat Detail Report" to="/app/report/vat-detail-report" />
                    <LinkCardLine title="Mode of Payment Report" to="/app/report/mode-of-payment-report" />
                </LinkCard>

                {/* <LinkCard title="Daily Reports">
                    <LinkCardLine title="Service Station Day Final Report" to="/app/report/service-station-day-final-report" />
                    <LinkCardLine title="Day Summary Dashboard" to="/app/report/day-summary-dashboard" />
                </LinkCard> */}

            </div>
        </>
    )
}

export default ReportPage
