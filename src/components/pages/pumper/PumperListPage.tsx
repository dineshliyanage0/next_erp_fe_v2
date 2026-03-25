import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import PumperListDataTable from "@/components/pages/pumper/components/PumperListDataTable.tsx";
import { useNavigate } from "react-router-dom";

const PumperListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Pumper",
            buttonVariant: "default",
            onClick: () => {
                navigate("new")
            }
        }
    ]

    return (
        <>
            <PageHeader title="Pumper" subtitle="Fuel Management" actions={pageActions} />

            <Panel>
                <PumperListDataTable />
            </Panel>
        </>
    )
}

export default PumperListPage