import PageHeader from "@/components/common/page-header/PageHeader.tsx";
import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronDown, Folder, FileText } from 'lucide-react';
import { useFrappeGetCall } from "frappe-react-hooks";
import { ACCOUNT, COMPANY } from "@/consts/methods.consts";
import { get } from "lodash";
import { ACCOUNTS_TAG, COMPANY_TAGS } from "@/consts/tag.consts";
import useIsLoading from "@/components/hooks/useIsLoading";
import { Switch } from "@/components/ui/switch";
import ViewOrCreateChildAccountPopover from "./components/ViewOrCreateChildAccountPopover";
interface Account {
    name: string;
    account_name: string;
    parent_account: string | null;
    is_group: Boolean;
    children?: Account[];
    balance?: number;
}
interface TreeNodeProps {
    node: Account;
    level?: number;
    onSelect: (node: Account) => void;
    selectedNode: string | null;
    expandedNodes: Set<string>;
    onToggleExpand: (nodeName: string) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({
    node,
    level = 0,
    onSelect,
    selectedNode,
    expandedNodes,
    onToggleExpand,
  
}) => {
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes.has(node.name);
    const isSelected = selectedNode === node.name;

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (hasChildren) {
            onToggleExpand(node.name);
        }
    };

    const handleSelect = () => {
        onSelect(node);
    };

    return (
        <div className="select-none">
            <div
                className={`flex items-center py-1 px-2 cursor-pointer hover:bg-gray-100 rounded-md transition-colors ${isSelected ? 'bg-gray-100' : ''
                    }`}
                style={{ paddingLeft: `${level * 20 + 8}px` }}
                onClick={handleSelect}
            >
                <div
                    className="flex items-center justify-center w-4 h-4 mr-2"
                    onClick={handleToggle}
                >
                    {hasChildren ? (
                        isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-gray-600" />
                        ) : (
                            <ChevronRight className="w-4 h-4 text-gray-600" />
                        )
                    ) : (
                        <span className="w-4 h-4" />
                    )}
                </div>

                <div className="flex items-center mr-2">
                    {node.is_group ? (
                        <Folder className="w-4 h-4 text-gray-600" />
                    ) : (
                        <FileText className="w-4 h-4 text-gray-600" />
                    )}
                </div>

                <div className="flex justify-between items-center w-full">
                    <ViewOrCreateChildAccountPopover 
                        parentAccount={{
                            name: node.name,
                            account_name: node.account_name,
                            is_group: node.is_group
                        }}
                    >
                        <span
                            className="text-sm text-gray-800 truncate max-w-[70%] hover:text-orange-500 transition-colors cursor-pointer"
                            title={node.name}
                        >
                            {node.name}
                        </span>
                    </ViewOrCreateChildAccountPopover>
                    
                    {typeof node.balance === "number" && (
                        <span className="text-sm text-gray-800 whitespace-nowrap">
                            {(() => {
                                const balance = node.balance;
                                const absoluteValue = Math.abs(balance);
                                const drCr = balance < 0 ? 'Cr' : 'Dr';
                                return `Rs ${absoluteValue.toLocaleString('en-US', {
                                    minimumFractionDigits: 2
                                })} ${drCr}`;
                            })()}
                        </span>
                    )}
                </div>

            </div>

            {hasChildren && isExpanded && (
                <div>
                    {node.children!.map(child => (
                        <TreeNode
                            key={child.name}
                            node={child}
                            level={level + 1}
                            onSelect={onSelect}
                            selectedNode={selectedNode}
                            expandedNodes={expandedNodes}
                            onToggleExpand={onToggleExpand}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

const AccountTree: React.FC = () => {

    const [accounts, setAccounts] = useState<Account[]>([]);
    const [treeData, setTreeData] = useState<Account[]>([]);
    const [selectedNode, setSelectedNode] = useState<string | null>(null);
    const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
    
    const { data, isLoading, isValidating }: any = useFrappeGetCall(ACCOUNT.GET_ACCOUNT_TREE,
        {}, ACCOUNTS_TAG.GET_ACCOUNT_TREE, { revalidateIfStale: true });

    const { data: _data, isLoading: settingsLoading, isValidating: settingsValidating } = useFrappeGetCall(COMPANY.GET_SETTINGS,
        {},
        COMPANY_TAGS.GET_SETTINGS)

    const loadingState = useIsLoading(isLoading, isValidating, settingsLoading, settingsValidating)

    const tree = get(data, "message.tree", [])
    const settings = get(_data, "message", {})

    useEffect(() => {
        setAccounts(data);
        setTreeData(tree);

        const rootNames: any = new Set(tree.map((node: any) => node.name));
        setExpandedNodes(rootNames);
    }, [JSON.stringify(tree)]);

    const handleNodeSelect = (node: Account) => {
        setSelectedNode(node.name);
    };

    const handleToggleExpand = (nodeName: string) => {
        const updated = new Set(expandedNodes);
        if (updated.has(nodeName)) {
            updated.delete(nodeName);
        } else {
            updated.add(nodeName);
        }
        setExpandedNodes(updated);
    };

    const expandAll = () => {
        const all: Set<string> = new Set();

        const collect = (nodes: Account[]) => {
            nodes.forEach(node => {
                if (node.children && node.children.length > 0) {
                    all.add(node.name);
                    collect(node.children);
                }
            });
        };

        collect(treeData);
        setExpandedNodes(all);
    };

    const collapseAll = () => {
        setExpandedNodes(new Set());
    };

    return (
        <>
            <PageHeader title="Accounts" subtitle="Accounting" actions={[]} isLoading={loadingState} />
           
            <div className="bg-white p-3 rounded-lg drop-shadow-sm border w-full">
                <div className="flex items-center justify-between mb-3">
                    <p className="font-semibold">{`${get(settings, 'company', '')} Accounts`}</p>
                    <div className="flex items-center gap-2">
                        <span className="text-sm">
                            {Array.from(expandedNodes).length > 0 ? 'Collapse All' : 'Expand All'}
                        </span>
                        <Switch
                            checked={Array.from(expandedNodes).length > 0}
                            onCheckedChange={(checked) => {
                                if (checked) {
                                    expandAll();
                                } else {
                                    collapseAll();
                                }
                            }}
                        />
                    </div>
                </div>

                {treeData.map(node => (
                    <TreeNode
                        key={node.name}
                        node={node}
                        onSelect={handleNodeSelect}
                        selectedNode={selectedNode}
                        expandedNodes={expandedNodes}
                        onToggleExpand={handleToggleExpand}

                    />
                ))}
            </div>
        </>
    )
}

export default AccountTree