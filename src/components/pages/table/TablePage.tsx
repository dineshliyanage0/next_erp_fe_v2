import { CustomTable } from "@/components/common/custom-table/CustomTable";
import PageHeader, { PageHeaderActions } from "@/components/common/page-header/PageHeader";
import { Panel } from "@/components/common/panel/Panel";
import { useCustomTable } from "@/components/hooks/useCustomTable";
import { CellContext, ColumnDef } from "@tanstack/react-table";

const data = [
    {
        id: "m5gr84i9",
        amount: 316,
        status: "success",
        email: "ken99@yahoo.com",
    },
    {
        id: "3u1reuv4",
        amount: 242,
        status: "success",
        email: "Abe45@gmail.com",
    },
    {
        id: "derv1ws0",
        amount: 837,
        status: "processing",
        email: "Monserrat44@gmail.com",
    },
    {
        id: "5kma53ae",
        amount: 874,
        status: "success",
        email: "Silas22@gmail.com",
    },
    {
        id: "bhqecj4p",
        amount: 721,
        status: "failed",
        email: "carmella@hotmail.com",
    },
]

export const TablePage = () => {
    const { sortHandler, linkHandler, optionHandler, badgeHandler, moneyHandler } = useCustomTable();

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "id",
            header: "ID",
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        alert(`I am about to navigate with ${ctx.getValue()}`);
                    }
                })
            }
        },
        {
            accessorKey: "status",
            header: "Status",
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: {
                        pending: 'yellow',
                        processing: 'blue',
                        success: 'green',
                        failed: 'yellow'
                    }
                })
            },
        },
        {
            accessorKey: "email",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Email'
                })
            },
            cell: ({ row }: CellContext<any, any>) => <div className="lowercase">{row.getValue("email")}</div>,
        },
        {
            accessorKey: "amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'amount'
                })
            }
        },
        {
            id: "actions",
            enableHiding: false,
            cell: ({ row }: CellContext<any, any>) => {
                const payment = row.original

                return optionHandler({
                    options: [
                        {
                            text: "View",
                            onClick: () => {
                                alert(`I am about to view ${payment.id}`)
                            },
                            isDisabled: true
                        },
                        {
                            text: "Edit",
                            onClick: () => {
                                alert(`I am about to edit ${payment.id}`)
                            },
                        },
                        {
                            text: "Delete",
                            onClick: () => {
                                alert(`I am about to delete ${payment.id}`)
                            },
                        },
                    ],
                })
            },
        },
    ]

    const columns2: ColumnDef<any>[] = [
        {
            accessorKey: "id",
            header: "ID",
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        alert(`I am about to navigate with ${ctx.getValue()}`);
                    }
                })
            }
        },
        {
            accessorKey: "status",
            header: "Status",
            cell(ctx) {
                return badgeHandler({
                    context: ctx,
                    colorSchema: {
                        pending: 'yellow',
                        processing: 'blue',
                        success: 'green',
                        failed: 'yellow'
                    }
                })
            },
        },
        {
            accessorKey: "email",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Email'
                })
            },
            cell: ({ row }: CellContext<any, any>) => <div className="lowercase">{row.getValue("email")}</div>,
        },
        {
            accessorKey: "amount",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Amount',
                    align: 'end'
                })
            },
            cell(ctx) {
                return moneyHandler({
                    context: ctx,
                    accessorKey: 'amount'
                })
            }
        }
    ]

    const pageActions: PageHeaderActions = [
        {
            text: "Save",
            onClick: () => { },
            buttonColorScheme: "orange"
        },
        {
            text: "View",
            onClick: () => { },
            buttonColorScheme: "green"
        },
        {
            text: "Update",
            onClick: () => { },
            buttonColorScheme: "blue"
        },
        {
            text: "Delete",
            onClick: () => { },
            buttonVariant: "destructive",
        },
        {
            text: "Connecting",
            onClick: () => { },
            buttonVariant: "default",
            isLoading: true
        },
        {
            text: "I am disabled",
            onClick: () => { },
            buttonVariant: "destructive",
            isDisabled: true
        },
    ]

    return (
        <>
            <PageHeader title={"Title"} subtitle={"Sub Title"} status={"Active"} statusColorSchema="blue"
                actions={pageActions} isLoading={false} enableBackButton={false} />
            <div className="flex flex-col gap-3">
                <Panel>
                    <CustomTable pagination={false} selection={false} columns={columns2} data={data} />
                </Panel>

                <Panel>
                    <CustomTable selection={true} columns={columns} data={data} />
                </Panel>
            </div>
        </>
    );
}