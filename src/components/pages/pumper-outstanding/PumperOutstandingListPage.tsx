import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useNavigate } from "react-router-dom";
import PurchaseInvoiceListDataTable from "../purchase-invoice/components/PurchaseInvoiceListDataTable";
import PumpListDataTable from "./components/OutstandingListDataTable";

const PumperOutstandingListPage = ()=>{
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        // {
        //     text: "Add Purchase Invoice",
        //     onClick: () => {
        //         navigate("new")
        //     },
        //     buttonVariant: "default"
        // }
    ]

    return (
        <>
            <PageHeader title="Pumper Outstanding" subtitle="Accounting" actions={pageActions}/>

            <Panel>
                <PumpListDataTable/>
            </Panel>
        </>
    )
}

export default PumperOutstandingListPage