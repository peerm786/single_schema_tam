import {
  CalenderIcon,
  Checked,
  FilterIcon,
  SearchIcon,
  UnChecked,
} from "@/app/[tenant]/constants/SVGApplications";
import TorusAvatar from "@/components/avatar";
import TorusModal from "@/components/modal";
import { useAppearanceStore } from "@/lib/store/appearance";
import { useLogsStore } from "@/lib/store/logsStore";
import {
  cn,
  expandFabricCodes,
  getTextColorForBackground,
} from "@/lib/utils/utility";
import { Dispatch, SetStateAction, useState } from "react";
import {
  Button,
  Dialog,
  DialogTrigger,
  Input,
  Popover,
} from "react-aria-components";
import CalenderPage from "./Calender";
import FilterItems from "./FilterItems";
import { getAllTenantUsers } from "@/lib/query/user-management.query";
import { getCookie } from "@/lib/utils/cookiemgmt";
import { useAppSelectorStore } from "@/lib/store/appSelector";
import { useTenant } from "@/app/[tenant]/TenantProvider";

type sortingConditions = "Newest" | "Oldest";

interface filterationProps {
  closeModal: () => void;
  setKeyForReinitializeLogs: Dispatch<SetStateAction<number>>;
  showGeneralErrorLogs: boolean;
  setShowGeneralErrorLogs: Dispatch<SetStateAction<boolean>>;
  onApplyFilters?: (filters: any) => void; //
}

type LogsFilterationModalProps = Omit<filterationProps, "closeModal">;

export default function LogsFilterationModal({
  setKeyForReinitializeLogs,
  showGeneralErrorLogs,
  setShowGeneralErrorLogs,
  onApplyFilters,
}: LogsFilterationModalProps) {
  const { theme } = useAppearanceStore();
  const [isOpen, setIsOpen] = useState(false);
  const { selectedApp } = useAppSelectorStore();

  return (
    <TorusModal
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      triggerButton={
        <div className="flex gap-[0.58vw] text-torus-md items-center">
          <FilterIcon fill={theme["text"]} />

          <span className="text-torus-md">Filter</span>
        </div>
      }
      triggerButtonStyle="logFilter text-torus-sm  h-full flex items-center gap-[0.29vw] leading-[1vh] border rounded-md px-[0.85vw] py-[0.85vh] cursor-pointer bg-torus-bg text-torus-text border-torus-border"
      title={
        <div className="flex gap-[0.58vw] text-torus-md items-center">
          <FilterIcon fill={theme["text"]} />

          <span className="text-torus-md">Filter</span>
        </div>
      }
      body={
        <LogsFilteration
          closeModal={() => setIsOpen(false)}
          setKeyForReinitializeLogs={setKeyForReinitializeLogs}
          showGeneralErrorLogs={showGeneralErrorLogs}
          setShowGeneralErrorLogs={setShowGeneralErrorLogs}
          onApplyFilters={onApplyFilters}
        />
      }
      confirmButton={null}
      cancelButton={null}
      modelClassName="w-[30.57vw] h-[90vh] flex flex-col overflow-hidden"
      bodyStyle="p-0 flex flex-col flex-1 min-h-0 overflow-hidden"
      // isDisabled={!selectedApp}
    />
  );
}

const LogsFilteration = ({
  closeModal,
  setKeyForReinitializeLogs,
  showGeneralErrorLogs,
  setShowGeneralErrorLogs,
  onApplyFilters,
}: filterationProps) => {
  const {
    users,
    setUsers,
    fabrics,
    setFabrics,
    range,
    setRange,
    refetch,
    setRefetch,
    logsSortOrder,
    setLogsSortOrder,
    logsTabList,
    isSTE,
    setIsSTE,
  } = useLogsStore();
  const [localSortOrder, setLocalSortOrder] = useState<string>(logsSortOrder);
  const [userSearchInput, setUserSearchInput] = useState<string>("");
  const { accentColor, fontSize, theme } = useAppearanceStore();
  const [localFabric, setLocalFabric] = useState(fabrics);
  const [localRange, setLocalRange] = useState<{
    start: string | null;
    end: string | null;
  }>(range ? range : { start: null, end: null });
  const [showLocalGeneralErrorLogs, setShowLocalGeneralErrorLogs] =
    useState(showGeneralErrorLogs);
  const [localIsSTE, setLocalIsSTE] = useState(isSTE);
  const [localUsers, setLocalUsers] = useState<Set<string>>(users);
  const tenant = useTenant();
  const token = getCookie("token");
  const { data: userList } = getAllTenantUsers(tenant, token);

  const sortbutton: sortingConditions[] = ["Newest", "Oldest"];

  const fabricList = [
    { key: "DF", label: "Data Fabric" },
    { key: "UF", label: "UI Fabric" },
    { key: "PF", label: "Process Fabric" },
    { key: "API", label: "API Fabric" },
    { key: "AIF", label: "AI Fabric" },
    { key: "CDF", label: "Deployment Fabric" },
  ];

  const handleUserSelection = (user: Record<string, string>) => {
    const selectedUserData = structuredClone(localUsers);
    if (selectedUserData.has(user.login_id)) {
      selectedUserData.delete(user.login_id);
    } else {
      selectedUserData.add(user.login_id);
    }
    setLocalUsers(selectedUserData);
  };

  const saveFilterationChanges = () => {
    const expandedFabricCodes = expandFabricCodes(Array.from(localFabric));
    setRange(localRange);
    setFabrics(localFabric);
    setRefetch(!refetch);
    setLogsSortOrder(localSortOrder);
    setUsers(localUsers);
    setShowGeneralErrorLogs(showLocalGeneralErrorLogs);
    setKeyForReinitializeLogs((prev: number) => prev + 1);
    setIsSTE(localIsSTE);
    const filtersData = {
      sortOrder: localSortOrder?.toLowerCase() as "newest" | "oldest",
      user: Array.from(localUsers),
      fabric: expandedFabricCodes,
      FromDate: localRange.start ?? undefined,
      ToDate: localRange.end ?? undefined,
      isSTE: localIsSTE,
    };

    onApplyFilters?.(filtersData);
    closeModal();
  };

  function formatDate(dateString: string | null) {
    if (dateString) {
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${day}-${month}-${year}`;
    } else {
      return undefined;
    }
  }

  return (
    <div className="flex flex-col w-full h-full min-h-0">
      <div className="flex-1 overflow-y-auto min-h-0 px-[0.58vw]">
        <div className="flex flex-col gap-[1.24vh] px-[0.58vw] py-[1.24vh]">
          <h1
            style={{ fontSize: `${fontSize * 0.62}vw` }}
            className="leading-[2.22vh] font-medium text-torus-text"
          >
            SORT BY
          </h1>
          <div className="flex gap-[0.58vw] flex-wrap text-nowrap">
            {sortbutton.map((item) => (
              <Button
                onPress={() => setLocalSortOrder(item)}
                key={item}
                style={{
                  backgroundColor:
                    localSortOrder == item ? accentColor : theme["bg"],
                  borderColor: theme["border"],
                  fontSize: `${fontSize * 0.62}vw`,
                }}
                className={cn(
                  `flex outline-none px-[0.29vw] py-[0.62vh] leading-[2.22vh] border rounded-md text-torus-text`,
                  {
                    "text-white": localSortOrder == item,
                  },
                )}
              >
                {item}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-[1.24vh] px-[0.58vw] py-[1.24vh]">
          <div className="flex justify-between items-center">
            <h1
              style={{ fontSize: `${fontSize * 0.62}vw` }}
              className="leading-[2.22vh] font-medium text-torus-text"
            >
              SORT BY DATE
            </h1>
            <Button
              className={`outline-none leading-[2.22vh] font-medium text-torus-text-opacity-35`}
              style={{ fontSize: `${fontSize * 0.62}vw` }}
              onPress={() => setLocalRange({ start: null, end: null })}
            >
              Clear All
            </Button>
          </div>
          <DialogTrigger>
            <Button
              style={{ fontSize: `${fontSize * 0.69}vw` }}
              className={`flex flex-col items-start max-w-[13.82vw] leading-[2.22vh] border rounded-md px-[0.8vw] py-[0.62vh] cursor-pointer outline-none bg-torus-bg-card text-torus-text-opacity-15`}
            >
              Select Date
              <span
                style={{ fontSize: `${fontSize * 0.72}vw` }}
                className="flex gap-[0.58vw] items-center justify-between leading-[2.22vh] text-torus-text"
              >
                <span className="text-nowrap">
                  {localRange.start
                    ? `${formatDate(localRange.start)} - ${formatDate(localRange.end)}`
                    : "dd/mm/yyyy - dd/mm/yyyy"}
                </span>
                <span
                  className={`flex items-center justify-center`}
                  style={{
                    width: `${fontSize * 0.83}vw`,
                    height: `${fontSize * 0.83}vw`,
                  }}
                >
                  <CalenderIcon
                    fill={theme["text"]}
                    width={`${fontSize * 0.83}vw`}
                    height={`${fontSize * 0.83}vw`}
                  />
                </span>
              </span>
            </Button>

            <Popover
              className="flex ml-[20vw] mt-[8vh] w-[30.93vw] h-[37.59vh] items-center justify-center"
              placement="bottom"
            >
              <Dialog className="flex focus:outline-none rounded-md">
                {({ close }) => (
                  <CalenderPage
                    close={close}
                    actualrange={localRange}
                    setActualRange={setLocalRange}
                  />
                )}
              </Dialog>
            </Popover>
          </DialogTrigger>
        </div>

        {/* state transition engine logic  */}
        <div
          className={cn("flex flex-col gap-[1.24vh] px-[0.58vw] py-[1.24vh]")}
        >
          <h1
            style={{ fontSize: `${fontSize * 0.72}vw` }}
            className="leading-[2.22vh] font-medium text-torus-text"
          >
            Is State Transition Engine Enabled
          </h1>
          <div className="flex gap-[1vw]">
            <div
              className={
                "flex gap-[0.3vw] items-center cursor-pointer text-torus-text"
              }
              onClick={() => {
                setLocalIsSTE(true);
              }}
              style={{
                fontSize: `${fontSize * 0.9}vw`,
              }}
            >
              <Input
                type="checkbox"
                checked={localIsSTE ? true : false}
                readOnly
                style={{
                  accentColor,
                }}
                className="bg-torus-bg-card border-torus-text-opacity-15"
              />
              true
            </div>
            <div
              className="flex gap-[0.3vw] items-center cursor-pointer text-torus-text"
              onClick={() => {
                setLocalIsSTE(false);
              }}
              style={{
                fontSize: `${fontSize * 0.9}vw`,
              }}
            >
              <Input
                type="checkbox"
                checked={localIsSTE ? false : true}
                readOnly
                style={{
                  accentColor,
                }}
              />
              false
            </div>
          </div>
        </div>

        <div
          className={cn("flex flex-col gap-[1.24vh] px-[0.58vw] py-[1.24vh]", {
            hidden: logsTabList != "exception",
          })}
        >
          <h1
            style={{ fontSize: `${fontSize * 0.62}vw` }}
            className="leading-[2.22vh] font-medium text-torus-text"
          >
            SHOW GENERAL ERRORS
          </h1>
          <div className="flex gap-[1vw] px-[1vw]">
            <div
              className={
                "flex gap-[0.3vw] items-center cursor-pointer text-torus-text"
              }
              onClick={() => {
                setShowLocalGeneralErrorLogs(true);
              }}
            >
              <Input
                type="radio"
                checked={showLocalGeneralErrorLogs ? true : false}
                readOnly
                style={{
                  accentColor,
                }}
              />
              true
            </div>
            <div
              className="flex gap-[0.3vw] items-center cursor-pointer text-torus-text"
              onClick={() => {
                setShowLocalGeneralErrorLogs(false);
              }}
            >
              <Input
                type="radio"
                checked={showLocalGeneralErrorLogs ? false : true}
                readOnly
                style={{
                  accentColor,
                }}
              />
              false
            </div>
          </div>
        </div>

        <div className="flex flex-col px-[0.58vw] py-[1.24vh]">
          <FilterItems
            items={fabricList}
            singleSelection={false}
            title="Fabrics"
            selectedKeys={localFabric}
            setSelectedKeys={(keys: any) => {
              setLocalFabric(keys);
            }}
            classNames={{
              container: "flex flex-col gap-[1.5vh]",
              listbox: "flex flex-col gap-[1.5vh]",
            }}
            isSearchNeeded={false}
            isDisabled={localIsSTE}
          />
        </div>

        <div className="flex flex-col gap-[1.24vh] px-[0.58vw] py-[1.24vh]">
          <div className="flex justify-between items-center">
            <h1
              style={{ fontSize: `${fontSize * 0.62}vw` }}
              className="leading-[2.22vh] font-medium text-torus-text"
            >
              USERS
            </h1>
            <Button
              className={`outline-none leading-[2.22vh] font-medium text-torus-text-opacity-35`}
              style={{ fontSize: `${fontSize * 0.62}vw` }}
              onPress={() => setLocalUsers(new Set([]))}
            >
              Clear All
            </Button>
          </div>

          <div
            style={{ fontSize: `${fontSize * 0.72}vw` }}
            className="flex gap-[.5vw] w-full items-center rounded-md border px-[1vw] py-[1vh] bg-torus-bg-card border-torus-text-opacity-15"
          >
            <span>
              <SearchIcon fill={theme["text"]} height="0.83vw" width="0.83vw" />
            </span>
            <Input
              type="text"
              placeholder="Search from users"
              value={userSearchInput}
              onChange={(e) => setUserSearchInput(e.target.value)}
              className="w-full focus:outline-none bg-torus-bg-card text-torus-text"
            />
          </div>

          <div className="flex flex-col gap-[1vh] overflow-y-auto h-[12vh]">
            {userList &&
              userList
                .filter(
                  (user: any) =>
                    user?.login_id
                      ?.toLowerCase()
                      .includes(userSearchInput.toLowerCase()) ||
                    user?.email
                      ?.toLowerCase()
                      .includes(userSearchInput.toLowerCase()),
                )
                .map((user: any) => (
                  <div
                    key={user.login_id}
                    onClick={() => handleUserSelection(user)}
                    className="flex gap-[0.58vw] items-center ml-[0.3vw]"
                  >
                    {localUsers.has(user.login_id) ? (
                      <Checked fill={accentColor} />
                    ) : (
                      <UnChecked />
                    )}
                    <div className="flex">
                      <TorusAvatar
                        borderColor={theme["border"]}
                        color={theme["text"]}
                        radius="full"
                        size="sm"
                        className="size-[2vw]!"
                      />
                    </div>
                    <div className="flex flex-col gap-[0.4vh]">
                      <h1
                        style={{ fontSize: `${fontSize * 0.83}vw` }}
                        className="leading-[1.85vh] font-medium text-torus-text"
                      >
                        {user.login_id}
                      </h1>
                      <h6
                        style={{ fontSize: `${fontSize * 0.62}vw` }}
                        className="leading-[1.85vh] font-normal text-torus-text-opacity-35"
                      >
                        {user.email}
                      </h6>
                    </div>
                  </div>
                ))}
          </div>
        </div>
      </div>
      <hr className="w-full border border-torus-border" />

      <div className="flex gap-[0.58vw] justify-end py-[1.87vh] pr-[0.58vw]">
        <button
          style={{ fontSize: `${fontSize * 0.78}vw` }}
          onClick={() => {
            closeModal();
          }}
          className="leading-[1.82vh] px-[1.17vw] py-[1.24vh] rounded-lg text-torus-text bg-torus-bg-card"
        >
          Cancel
        </button>
        <button
          onClick={saveFilterationChanges}
          style={{
            backgroundColor: accentColor,
            fontSize: `${fontSize * 0.78}vw`,
            color: `${getTextColorForBackground(accentColor)}`,
          }}
          className="leading-[1.82vh] px-[1.46vw] py-[1.24vh] rounded-lg"
        >
          Save
        </button>
      </div>
    </div>
  );
};
