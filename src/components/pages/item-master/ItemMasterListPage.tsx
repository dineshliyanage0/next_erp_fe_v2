import { useNavigate } from "react-router-dom";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import ItemMasterListDataTable from "@/components/pages/item-master/components/ItemMasterListDataTable.tsx";

const ItemMasterListPage = () => {
    const navigate = useNavigate();

    const pageActions: PageHeaderActions = [
        {
            text: "Add Item",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Item Master" subtitle="Stock" actions={pageActions} />
            <ItemMasterListDataTable />
        </>
    )
}

export default ItemMasterListPage