import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import {useNavigate} from "react-router-dom";
import {Panel} from "@/components/common/panel/Panel.tsx";
import ServiceInvoiceListDataTable from "@/components/pages/service-invoice/components/ServiceInvoiceListDataTable.tsx";

const ServiceInvoiceListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Service Invoice",
            onClick: () => {
                navigate("new")
            },
            buttonVariant:"default"
        }
    ]

    return (
        <>
            <PageHeader title="Service Invoice" subtitle="Service Management" actions={pageActions}/>

            <Panel>
                <ServiceInvoiceListDataTable/>
            </Panel>
        </>
    )
}

export default ServiceInvoiceListPage