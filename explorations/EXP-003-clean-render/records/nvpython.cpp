#include <windows.h>
#include <stdio.h>
// Request the discrete GPU in this process only, without changing global preferences.
extern "C" __declspec(dllexport) DWORD NvOptimusEnablement = 1;
int main(int argc,char **argv){
 if(argc<3){fprintf(stderr,"usage: nvpython.exe path/to/python314.dll script.py [args]\n");return 2;}
 HMODULE python=LoadLibraryExA(argv[1],NULL,LOAD_WITH_ALTERED_SEARCH_PATH);
 if(!python)return 3;
 auto main_fn=reinterpret_cast<int (*)(int,char**)>(GetProcAddress(python,"Py_BytesMain"));
 if(!main_fn)return 4;
 return main_fn(argc-1,argv+1);
}
