import { CustomTable } from '@/components/common/custom-table/CustomTable';
import { Panel, PanelActionType } from '@/components/common/panel/Panel';
import { useCustomTable } from '@/components/hooks/useCustomTable';
import useDisclosure from '@/components/hooks/useDisclosure';
import useIsLoading from '@/components/hooks/useIsLoading';
import { useRequestData } from '@/components/hooks/useRequestData';
import { GL_DETERMINATION } from '@/consts/methods.consts';
import { frappeErrorHandlerV2, stringIsEmpty } from '@/utils/utils';
import { ColumnDef } from '@tanstack/react-table';
import { useFormik } from 'formik';
import { keyInvalidator, useFrappeDeleteCall, useFrappeDeleteDoc, useFrappeGetCall } from 'frappe-react-hooks';
import { get } from 'lodash';
import { useNavigate } from 'react-router-dom';
import { useSwrKey } from '@/components/hooks/useSwrKey';
import { GL_ACCOUNT_DETERMINATION_TAGS } from '@/consts/tag.consts';
import CreateGLAccountDeterminationDialog from './CreateGLAccountDeterminationDialog';
import { useConfirmationDialog } from '@/components/hooks/useConfirmationDialog';
import { toast } from 'sonner';

const initialArgs = {
    limit: 1000000,
    orderBy: {
        field: 'creation',
        order: 'desc',
    }
}

const ItemGlAccountDetermincationsTable = ({ id }: any) => {
    const { sortHandler, linkHandler, headerHandler, actionHandler } = useCustomTable()
    const navigate = useNavigate()
    const disclosure = useDisclosure()
    const { showConfirmationDialog, hideConfirmationDialog } = useConfirmationDialog()
    const swrKey: any = useSwrKey(GL_ACCOUNT_DETERMINATION_TAGS.GET_ITEM_GL_DETERMINATION_LIST, id)

    const { data: response, isLoading, isValidating } = useFrappeGetCall(
        GL_DETERMINATION.GET_ITEM_GL_DETERMINATION,
        { id },
        swrKey)

    const { deleteDoc, loading: deleting } = useFrappeDeleteDoc()


    const data = get(response, 'message', [])

    const { payload, setRequestData } = useRequestData();
    const loading: boolean = useIsLoading(isLoading, isValidating)

    const onDelete = (id: any) => {
        showConfirmationDialog({
            onConfirm: () => {
                toast.promise(deleteDoc('GL Account Determination', id), {
                    loading: "Deleting...",
                    error: (error: Error) => {
                        return frappeErrorHandlerV2(error);
                    },
                    success(res) {
                        keyInvalidator([swrKey])
                        return "The account determination has been successfully deleted";
                    }
                });
            },
            description: "Are you sure, You want to delete this GL Account Determination?"
        })
    }

    const columns: ColumnDef<any>[] = [
        {
            accessorKey: "name",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'ID',
                })
            },
            cell(ctx) {
                return linkHandler({
                    context: ctx,
                    onClick: () => {
                        const id: string = ctx.row.getValue("name")
                        navigate(`/app/gl-determination/${id}`)
                    }
                })
            }
        },
        {
            accessorKey: "income_account",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Income Account',
                })
            }
        },
        {
            accessorKey: "expense_account",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Expense Account',
                })
            }
        },
        {
            accessorKey: "stock_account",
            header(ctx) {
                return sortHandler({
                    context: ctx,
                    text: 'Stock Account',
                    align: 'end'
                })
            },
            cell(ctx) {
                const value: any = ctx.getValue()
                return <div className="flex justify-end">
                    {stringIsEmpty(value)}
                </div>
            }
        },
        {
            accessorKey: "--",
            header() {
                return headerHandler("Actions", "end")
            },
            cell(ctx) {

                return (
                    <div className="float-end">
                        {actionHandler([
                            {
                                text: "Delete", onClick() {
                                    onDelete(ctx.row.original.name)
                                },

                            },
                        ])}
                    </div>
                )
            }
        }
    ]

    const formik = useFormik({
        initialValues: {
            item_group: null,
            name: null
        },
        onSubmit: () => {
        },
    })

    const panelActions: Array<PanelActionType> = [
        {
            text: 'Create GL Account Determination',
            onClick: disclosure.onOpen,
            buttonVariant: "default"
        }
    ]

    return (
        <>
            <CreateGLAccountDeterminationDialog disclosure={disclosure} id={id} type={"Item"} />

            <Panel title="GL Account Determinations" topPadding actions={panelActions}>
                <CustomTable
                    pagination={false}
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: [],
                        minFilterCount: 3,
                        swrKeyPrefix: "",
                        setRequestData
                    }} isLoading={loading} columns={columns} showColumnFilters={false} data={data} />
            </Panel>
        </>
    )
};

export default ItemGlAccountDetermincationsTable;
