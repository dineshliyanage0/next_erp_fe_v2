import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import { useNavigate } from "react-router-dom";
import ItemGroupDataTable from "./components/ItemGroupDataTable";

const ItemGroupsListPage = () => {
    const navigate = useNavigate();

    const headerActions: PageHeaderActions = [
        {
            text: "Add Item Group",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Item Group" subtitle="Stock" actions={headerActions} />
            <Panel>
                <ItemGroupDataTable />
            </Panel>
        </>
    )
}

export default ItemGroupsListPage;