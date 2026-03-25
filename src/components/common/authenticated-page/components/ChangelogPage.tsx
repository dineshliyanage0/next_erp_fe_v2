import { Badge } from '@/components/ui/badge'
import { SHADCN } from '@/consts/methods.consts'
import { SHADCN_TAGS } from '@/consts/tag.consts'
import { BADGE_CLASSES, CHANGELOG_COLOR_SCHEMA, dateFormatter, STATUS_FLOW_COLORS } from '@/utils/utils'
import clsx from 'clsx'
import { useFrappeGetCall } from 'frappe-react-hooks'
import { get } from 'lodash'
import { LucideLoader } from 'lucide-react'
import Image from "@/assets/no_items-5.png"
import { Panel } from '../../panel/Panel'
import PageHeader from '../../page-header/PageHeader'

const ChangelogPage = () => {
    const { data: changelogData, isLoading } = useFrappeGetCall(
        SHADCN.GET_CHANGELOG,
        { app: 'base-app' },
        SHADCN_TAGS.GET_CHANGELOG,
        { keepPreviousData: true }
    )

    const changelog = get(changelogData, 'message', [])
    const flowMarkup = changelog.map((flow: any) => <FlowLine flow={flow} key={flow.idx} />)


    return (
        <>
            <PageHeader subtitle='Track recent changes, updates, and fixes in the system.' title='System Changelog' />
            <div className="grid gap-3">
                {isLoading &&
                    <div className="flex w-full justify-center items-center h-40">
                        <LucideLoader className="animate-spin" />
                    </div>}


                {!isLoading && changelog.length > 0 &&
                    <div className="space-y-5 col-span-3 border-l-2 border-dashed ml-2">
                        {flowMarkup}
                    </div>
                }

                {!isLoading && changelog.length == 0 &&
                    <div className="col-span-3 flex flex-col items-center justify-between relative">
                        <img src={Image} className='bg-transparent w-[500px] h-[500px]' />
                        <p className="text-gray-400 absolute bottom-10 flex justify-center items-center z-50">No updates available.</p>
                    </div>
                }


            </div>
        </>

    )
}

export default ChangelogPage


const FlowLine = ({ flow }: { flow: any }) => {

    return (
        <>
            <div className="relative w-full">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                    className={clsx("absolute -top-0.5 z-10 -ml-[10px] h-5 w-5 rounded-full", STATUS_FLOW_COLORS[CHANGELOG_COLOR_SCHEMA[flow.type]])}>
                    <path fill-rule="evenodd"
                        d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z"
                        clip-rule="evenodd" />
                </svg>
                <div className="ml-6">
                    <Panel>
                        <p className="font-bold text-base text-gray-800 ms-0">{flow.title}</p>
                        <p className="my-1 text-sm text-gray-500">{flow.description}</p>
                        <div className="flex items-center gap-2 mt-3">
                            <Badge className={BADGE_CLASSES[CHANGELOG_COLOR_SCHEMA[flow.type]]}>{flow.type}</Badge>
                            <p className="text-sm text-gray-400">{dateFormatter(flow.creation)}</p>
                        </div>
                    </Panel>
                </div>
            </div>
        </>
    );
};
