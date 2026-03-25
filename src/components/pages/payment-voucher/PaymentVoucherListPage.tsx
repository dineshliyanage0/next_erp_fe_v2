import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useNavigate } from "react-router-dom";
import PaymentVoucherListDataTable from "./components/PaymentVoucherListDataTable";

const PaymentVoucherListPage = () => {
    const navigate = useNavigate()

    const headerActions: PageHeaderActions = [
        {
            text: "Add Payment Voucher",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Payment Vouchers" subtitle="Account" actions={headerActions} />

            <Panel>
                <PaymentVoucherListDataTable />
            </Panel>
        </>
    )
}

export default PaymentVoucherListPage