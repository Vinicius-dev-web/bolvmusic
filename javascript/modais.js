
function upload(){

    const modal = document.getElementById("register-modal")

    modal.classList.add("abrir")

    modal.addEventListener("click", (e) => {

        if(e.target.id == "register-modal"){

            modal.remove("abrir")
        }
    })
}