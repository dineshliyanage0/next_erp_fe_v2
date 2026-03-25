import { CustomTable } from '@/components/common/custom-table/CustomTable';
import { Panel, PanelActionType } from '@/components/common/panel/Panel';
import { useCustomTable } from '@/components/hooks/useCustomTable';
import useIsLoading from '@/components/hooks/useIsLoading';
import { useRequestData } from '@/components/hooks/useRequestData';
import { GL_DETERMINATION } from '@/consts/methods.consts';
import { stringIsEmpty } from '@/utils/utils';
import { ColumnDef } from '@tanstack/react-table';
import { useFormik } from 'formik';
import { useFrappeGetCall } from 'frappe-react-hooks';
import { get } from 'lodash';
import { useNavigate } from 'react-router-dom';
import useDisclosure from '@/components/hooks/useDisclosure';
import { useSwrKey } from '@/components/hooks/useSwrKey';
import { GL_ACCOUNT_DETERMINATION_TAGS } from '@/consts/tag.consts';
import CreateGLAccountDeterminationDialog from './CreateGLAccountDeterminationDialog';

const initialArgs = {
    limit: 15,
    orderBy: {
        field: 'creation',
        order: 'desc',
    }
}

const ItemGroupGlAccountDetermincationsTable = ({ id }: any) => {
    const { sortHandler, linkHandler } = useCustomTable()
    const navigate = useNavigate()
    const disclosure = useDisclosure()

    const { data: response, isLoading, isValidating } = useFrappeGetCall(GL_DETERMINATION.GET_ITEM_GROUP_GL_DETERMINATION,
        { id },
        useSwrKey(GL_ACCOUNT_DETERMINATION_TAGS.GET_ITEM_GROUP_GL_DETERMINATION_LIST, id))

    const data = get(response, 'message', [])

    const { payload, setRequestData } = useRequestData();
    const loading: boolean = useIsLoading(isLoading, isValidating)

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
                    align: "end"
                })
            },
            cell(ctx) {
                const value: any = ctx.getValue()
                return <div className="flex justify-end">
                    {stringIsEmpty(value)}
                </div>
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
            <CreateGLAccountDeterminationDialog disclosure={disclosure} id={id} type={"Item Group"} />

            <Panel title="GL Account Determinations" topPadding actions={panelActions}>
                <CustomTable
                    pagination={false}
                    filterConfig={{
                        initialArgs,
                        filterFormik: formik,
                        filters: [],
                        minFilterCount: 3,
                        swrKeyPrefix: "",
                        setRequestData,
                    }} isLoading={loading} columns={columns} showColumnFilters={false} data={data}
                />
            </Panel >
        </>
    )
};

export default ItemGroupGlAccountDetermincationsTable;
