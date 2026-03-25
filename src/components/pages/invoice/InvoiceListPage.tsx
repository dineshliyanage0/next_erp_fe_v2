import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import {useNavigate} from "react-router-dom";
import InvoiceListDataTable from "@/components/pages/invoice/components/InvoiceListDataTable.tsx";
import {Panel} from "@/components/common/panel/Panel.tsx";

const InvoiceListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Sales Invoice",
            onClick: () => {
                navigate("new")
            },
            buttonVariant:"default"
        }
    ]

    return (
        <>
            <PageHeader title="Sales Invoice" subtitle="Accounting" actions={pageActions}/>

            <Panel>
                <InvoiceListDataTable/>
            </Panel>
        </>
    )
}

export default InvoiceListPage