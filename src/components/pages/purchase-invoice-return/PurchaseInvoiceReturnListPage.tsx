import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import {useNavigate} from "react-router-dom";
import {Panel} from "@/components/common/panel/Panel.tsx";
import PurchaseInvoiceListDataTable from "./components/PurchaseInvoiceListDataTable";

const PurchaseInvoiceListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Purchase Invoice Return",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Debit Note" subtitle="Purchasing" actions={pageActions}/>

            <Panel>
                <PurchaseInvoiceListDataTable/>
            </Panel>
        </>
    )
}

export default PurchaseInvoiceListPage;