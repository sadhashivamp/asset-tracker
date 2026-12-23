import { act, fireEvent, render, screen } from "@testing-library/react";
import { Profiler } from "react";
import { StoreProvider } from "@/store/StoreProvider";
import { AssetTracker } from "./AssetTracker";
import * as controls from "./TrackerControls";

jest.mock("./TrackerControls", () => {
  const actual = jest.requireActual("./TrackerControls");
  const { memo } = jest.requireActual("react");
  const onRender = jest.fn();
  return {
    onRender,
    TrackerControls: memo((props: controls.TrackerSettings) => {
      onRender();
      return <actual.TrackerControls {...props} />;
    }),
  };
});

const controlsRendered = (
  jest.requireMock("./TrackerControls") as { onRender: jest.Mock }
).onRender;

describe("AssetTracker", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Math, "random").mockReturnValue(0.5);
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it("re-renders the price but not the controls when prices arrive", () => {
    const onCommit = jest.fn();
    render(
      <StoreProvider>
        <Profiler id="tracker" onRender={onCommit}>
          <AssetTracker assetID="BTC" />
        </Profiler>
      </StoreProvider>,
    );
    controlsRendered.mockClear();
    onCommit.mockClear();

    act(() => jest.advanceTimersByTime(4000));

    expect(screen.getAllByText("$60,000.00")).toHaveLength(3);
    expect(onCommit).toHaveBeenCalled();
    expect(controlsRendered).not.toHaveBeenCalled();
  });

  it("shows an alert once a price reaches the typed threshold", () => {
    render(
      <StoreProvider>
        <AssetTracker assetID="BTC" />
      </StoreProvider>,
    );
    fireEvent.change(screen.getByLabelText("Alert when price reaches"), {
      target: { value: "59000" },
    });
    act(() => jest.advanceTimersByTime(1000));
    expect(screen.getByText(/reached your/)).toBeInTheDocument();
  });
});
