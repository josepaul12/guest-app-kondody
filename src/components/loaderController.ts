type LoaderControllerType = {
  showLoader: () => void;
  hideLoader: () => void;
};

let controller: LoaderControllerType | null = null;

export const setLoaderController = (c: LoaderControllerType) => {
  controller = c;
};

export const showLoader = () => {
  controller?.showLoader();
};

export const hideLoader = () => {
  controller?.hideLoader();
}; 