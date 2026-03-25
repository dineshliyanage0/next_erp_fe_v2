import {useNavigate} from "react-router-dom";
import PageHeader, {PageHeaderActions} from "@/components/common/page-header/PageHeader.tsx";
import {Panel} from "@/components/common/panel/Panel.tsx";
import PumpListDataTable from "@/components/pages/pump/components/PumpListDataTable.tsx";

const PumpListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Pump",
            onClick: () => {
                navigate("new")
            },
            buttonVariant:"default"
        }
    ]

    return (
        <>
            <PageHeader title="Pump" subtitle="Fuel Management" actions={pageActions}/>

            <Panel>
                <PumpListDataTable/>
            </Panel>
        </>
    )
}

export default PumpListPage