import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import useDisclosure from "@/components/hooks/useDisclosure";
import CreateNewVehicleDialog from "./components/CreateNewVehicleDialog";
import VehicleListDataTable from "./components/VehicleListDataTable";
import { NewVehicleBase } from "@/classes/NewVehicleBase";

export const VehicleListPage = () => {
    const disclosure = useDisclosure()
    const base = new NewVehicleBase()

    const pageActions: PageHeaderActions = [
        {
            text: "New Vehicle",
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <CreateNewVehicleDialog disclosure={disclosure} base={base} />
            <PageHeader actions={pageActions} title="Vehicles" subtitle="Service Management" />
            <Panel>
                <VehicleListDataTable />
            </Panel>
        </>
    )
}