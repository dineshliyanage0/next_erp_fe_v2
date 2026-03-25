import PageHeader from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import ModeOfPaymentListDataTable from "./components/ModeOfPaymentListDataTable";

const ModeOfPaymentListPage = () => {

    return (
        <>
            <PageHeader title="Mode of Payment" subtitle="Accounting" />

            <Panel>
                <ModeOfPaymentListDataTable />
            </Panel>
        </>
    )
}

export default ModeOfPaymentListPage