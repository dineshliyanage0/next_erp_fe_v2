import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { useNavigate } from "react-router-dom";
import { Panel } from "@/components/common/panel/Panel.tsx";
import InvoiceReturnListDataTable from "./components/InvoiceReturnListDataTable";

const InvoiceReturnListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Sales Return",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Sales Invoice Return" subtitle="Accounting" actions={pageActions} />

            <Panel>
                <InvoiceReturnListDataTable />
            </Panel>
        </>
    )
}

export default InvoiceReturnListPage
