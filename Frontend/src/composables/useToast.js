import { reactive, nextTick } from 'vue';

const toastState = reactive({
  visible: false,
  message: '',
  type: 'success',
  duration: 3500,
  position: 'bottom-right'
});

export function useToast() {
  function showToast(message, type = 'success', duration = 3500, position = 'bottom-right') {
    const apply = () => {
      toastState.message = message;
      toastState.type = type;
      toastState.duration = duration;
      toastState.position = position;
      toastState.visible = true;
    };

    if (toastState.visible) {
      toastState.visible = false;
      nextTick(apply);
    } else {
      apply();
    }
  }

  function hideToast() {
    toastState.visible = false;
  }

  return {
    toastState,
    showToast,
    hideToast
  };
}
