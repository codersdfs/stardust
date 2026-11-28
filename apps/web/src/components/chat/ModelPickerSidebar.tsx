import { useUiText } from "~/i18n/useUiText";

import { Toolbar } from "@base-ui/react/toolbar";
import { LayoutGridIcon, StarIcon } from "lucide-react";
import { type ProviderInstanceId } from "@t3tools/contracts";
import { memo } from "react";
import { ProviderInstanceIcon } from "./ProviderInstanceIcon";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../ui/tooltip";
import "./composerV9.css";
import {
  isProviderInstancePickerReady,
  shouldShowInstanceBadge,
  type ProviderInstanceEntry,
} from "../../providerInstances";

export type ModelPickerTabId = ProviderInstanceId | "favorites" | "all";

function describeUnavailableInstance(entry: ProviderInstanceEntry): string {
  const label = entry.displayName;
  // An unavailable instance (a driver this build lacks or the policy leaves out) says why instead.
  if ((!entry.enabled && entry.isAvailable) || entry.status === "disabled") {
    return `${label}: Disabled in settings.`;
  }
  if (entry.status === "ready" && entry.isAvailable) {
    return label;
  }
  const kind =
    entry.status === "error" ? "Unavailable" : entry.status === "warning" ? "Limited" : "Not ready";
  const msg = entry.snapshot.message?.trim();
  return msg ? `${label}: ${kind}. ${msg}` : `${label}: ${kind}.`;
}

export const ModelPickerSidebar = memo(function ModelPickerSidebar(props: {
  selectedInstanceId: ModelPickerTabId;
  onSelectInstance: (instanceId: ModelPickerTabId) => void;
  onFocusSearch: () => void;
  instanceEntries: ReadonlyArray<ProviderInstanceEntry>;
  showFavorites?: boolean;
  showAll?: boolean;
  disabledInstanceIds?: ReadonlySet<ProviderInstanceId>;
  selectableUnavailableInstanceIds?: ReadonlySet<ProviderInstanceId>;
  getDisabledInstanceTooltip?: (entry: ProviderInstanceEntry) => string;
}) {
  const uiText = useUiText();
  const handleSelect = (instanceId: ModelPickerTabId) => {
    props.onSelectInstance(instanceId);
  };
  const showFavorites = props.showFavorites ?? true;
  const showAll = props.showAll ?? true;

  return (
    <Toolbar.Root
      data-model-picker-sidebar="true"
      data-v9-mp-tabs
      aria-label={uiText("Providers")}
      orientation="vertical"
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === "ArrowRight") {
          event.preventDefault();
          props.onFocusSearch();
        }
      }}
    >
      {showFavorites ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <Toolbar.Button
                data-model-picker-provider="favorites"
                data-v9-mp-tab
                type="button"
                aria-pressed={props.selectedInstanceId === "favorites"}
                aria-label={uiText("Frequent")}
                onClick={() => handleSelect("favorites")}
              >
                <StarIcon aria-hidden="true" className="size-3.5" />
                <span className="sr-only">{uiText("Frequent")}</span>
              </Toolbar.Button>
            }
          />
          <TooltipPopup side="right" align="center">
            {uiText("Frequent")}
          </TooltipPopup>
        </Tooltip>
      ) : null}

      {showAll ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <Toolbar.Button
                data-model-picker-provider="all"
                data-v9-mp-tab
                type="button"
                aria-pressed={props.selectedInstanceId === "all"}
                aria-label={uiText("All")}
                onClick={() => handleSelect("all")}
              >
                <LayoutGridIcon aria-hidden="true" className="size-3.5" />
                <span className="sr-only">{uiText("All")}</span>
              </Toolbar.Button>
            }
          />
          <TooltipPopup side="right" align="center">
            {uiText("All")}
          </TooltipPopup>
        </Tooltip>
      ) : null}

      {props.instanceEntries.map((entry) => {
        const isUnavailable = !isProviderInstancePickerReady(entry);
        const isContextDisabled = props.disabledInstanceIds?.has(entry.instanceId) ?? false;
        const unavailableSelectionIsReachable =
          props.selectableUnavailableInstanceIds?.has(entry.instanceId) ?? false;
        const isDisabled = (isUnavailable && !unavailableSelectionIsReachable) || isContextDisabled;
        const isSelected = props.selectedInstanceId === entry.instanceId;
        const showInstanceBadge = shouldShowInstanceBadge(entry, props.instanceEntries);

        const tooltip = isUnavailable
          ? describeUnavailableInstance(entry)
          : isContextDisabled
            ? (props.getDisabledInstanceTooltip?.(entry) ?? entry.displayName)
            : entry.displayName;

        return (
          <Tooltip key={entry.instanceId}>
            <TooltipTrigger
              render={
                isDisabled ? (
                  <span className="inline-flex shrink-0">
                    <Toolbar.Button
                      data-model-picker-provider={entry.instanceId}
                      data-provider-accent-color={entry.accentColor}
                      data-v9-mp-tab
                      type="button"
                      disabled={isDisabled}
                      focusableWhenDisabled={!isDisabled}
                      aria-pressed={isSelected}
                      aria-label={tooltip}
                      onClick={() => !isDisabled && handleSelect(entry.instanceId)}
                    >
                      <ProviderInstanceIcon
                        driverKind={entry.driverKind}
                        displayName={entry.displayName}
                        accentColor={entry.accentColor}
                        acpRegistryAgentId={entry.acpRegistryAgentId}
                        acpRegistryIconUrl={entry.acpRegistryIconUrl}
                        showBadge={showInstanceBadge}
                        size="compact"
                        className="size-3"
                        iconClassName="size-3"
                      />
                      <span className="sr-only">{entry.displayName}</span>
                    </Toolbar.Button>
                  </span>
                ) : (
                  <Toolbar.Button
                    data-model-picker-provider={entry.instanceId}
                    data-provider-accent-color={entry.accentColor}
                    data-v9-mp-tab
                    type="button"
                    disabled={isDisabled}
                    focusableWhenDisabled={!isDisabled}
                    aria-pressed={isSelected}
                    aria-label={tooltip}
                    onClick={() => !isDisabled && handleSelect(entry.instanceId)}
                  >
                    <ProviderInstanceIcon
                      driverKind={entry.driverKind}
                      displayName={entry.displayName}
                      accentColor={entry.accentColor}
                      acpRegistryAgentId={entry.acpRegistryAgentId}
                      acpRegistryIconUrl={entry.acpRegistryIconUrl}
                      showBadge={showInstanceBadge}
                      size="compact"
                      className="size-3"
                      iconClassName="size-3"
                    />
                    <span className="sr-only">{entry.displayName}</span>
                  </Toolbar.Button>
                )
              }
            />
            <TooltipPopup side="right" align="center">
              {tooltip}
            </TooltipPopup>
          </Tooltip>
        );
      })}
    </Toolbar.Root>
  );
});
