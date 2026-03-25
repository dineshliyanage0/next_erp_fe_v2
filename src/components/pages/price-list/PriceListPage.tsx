import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader.tsx";
import { Panel } from "@/components/common/panel/Panel.tsx";
import PriceListDataTable from "@/components/pages/price-list/components/PriceListDataTable.tsx";
import { useNavigate } from "react-router-dom";

const PriceListPage = () => {
    const navigate = useNavigate();

    const headerActions: PageHeaderActions = [
        {
            text: "Add Price List",
            onClick: () => {
                navigate("new")
            },
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <PageHeader title="Price List" subtitle="Stock" actions={headerActions} />
            <Panel>
                <PriceListDataTable />
            </Panel>
        </>
    )
}

export default PriceListPage