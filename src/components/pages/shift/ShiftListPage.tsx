import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import ShiftListDataTable from "@/components/pages/shift/components/ShiftListDataTable.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useNavigate } from "react-router-dom";

const ShiftListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Shift",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default",
        }
    ]

    return (
        <>
            <PageHeader title="Shift" subtitle="Fuel Management" actions={pageActions} />

            <Panel>
                <ShiftListDataTable />
            </Panel>
        </>
    )
}

export default ShiftListPage